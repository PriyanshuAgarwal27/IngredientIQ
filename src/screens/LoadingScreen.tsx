import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Product, AIAnalysis } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { useHistory } from '../contexts/HistoryContext';
import { fetchProductByBarcode, getProductImageUrl, formatNutrimentsForAI } from '../services/openFoodFacts';
import { analyzeProductWithAI } from '../services/groqAnalysis';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Colors, Spacing, FontSize } from '../constants/theme';

type LoadingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Loading'>;
type LoadingScreenRouteProp = RouteProp<RootStackParamList, 'Loading'>;

type LoadingStep = 'scanning' | 'fetching' | 'analyzing' | 'complete' | 'error';

interface StepConfig {
  label: string;
  icon: string;
  description: string;
}

const stepConfigs: Record<LoadingStep, StepConfig> = {
  scanning: {
    label: 'Processing',
    icon: '📷',
    description: 'Barcode scanned successfully',
  },
  fetching: {
    label: 'Fetching Product',
    icon: '🔍',
    description: 'Looking up product in Open Food Facts database',
  },
  analyzing: {
    label: 'AI Analysis',
    icon: '🧠',
    description: 'Analyzing nutritional data with AI',
  },
  complete: {
    label: 'Complete',
    icon: '✅',
    description: 'Analysis complete',
  },
  error: {
    label: 'Error',
    icon: '❌',
    description: 'An error occurred',
  },
};

export const LoadingScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<LoadingScreenNavigationProp>();
  const route = useRoute<LoadingScreenRouteProp>();
  const isFocused = useIsFocused();
  const { settings, hasApiKey } = useSettings();
  const { addToHistory } = useHistory();
  
  const { barcode } = route.params;
  
  const [currentStep, setCurrentStep] = useState<LoadingStep>('scanning');
  const [error, setError] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  
  const progressAnim = new Animated.Value(0);
  const stepAnim = new Animated.Value(0);

  useEffect(() => {
    if (isFocused) {
      processBarcode();
    }
  }, [isFocused]);

  useEffect(() => {
    // Animate progress
    Animated.timing(progressAnim, {
      toValue: getStepProgress(currentStep),
      duration: 500,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, [currentStep]);

  const getStepProgress = (step: LoadingStep): number => {
    const steps: LoadingStep[] = ['scanning', 'fetching', 'analyzing', 'complete'];
    const index = steps.indexOf(step);
    return (index + 1) / steps.length;
  };

  const processBarcode = async () => {
    try {
      // Step 1: Scanning complete
      setCurrentStep('scanning');
      await delay(500);

      // Step 2: Fetch product data
      setCurrentStep('fetching');
      const productData = await fetchProductByBarcode(barcode);
      
      if (!productData) {
        throw new Error('Product not found. This barcode may not exist in the Open Food Facts database.');
      }
      
      setProduct(productData);
      await delay(500);

      // Step 3: AI Analysis
      setCurrentStep('analyzing');
      
      if (hasApiKey) {
        const nutriments = formatNutrimentsForAI(productData.nutriments);
        
        const aiAnalysis = await analyzeProductWithAI(
          settings.groqApiKey,
          settings.selectedModel,
          productData.product_name,
          productData.brands,
          productData.ingredients_text,
          nutriments,
          settings.backendProxyUrl || undefined
        );
        
        setAnalysis(aiAnalysis);
        
        // Add to history
        await addToHistory({
          id: `${productData.code}-${Date.now()}`,
          barcode: productData.code,
          productName: productData.product_name,
          brand: productData.brands,
          imageUrl: getProductImageUrl(productData),
          rating: aiAnalysis.overall_rating,
          verdict: aiAnalysis.verdict,
          timestamp: Date.now(),
          product: productData,
          analysis: aiAnalysis,
        });
      } else {
        // Create default analysis without AI
        const defaultAnalysis = createDefaultAnalysis(productData);
        setAnalysis(defaultAnalysis);
        
        await addToHistory({
          id: `${productData.code}-${Date.now()}`,
          barcode: productData.code,
          productName: productData.product_name,
          brand: productData.brands,
          imageUrl: getProductImageUrl(productData),
          rating: 5,
          verdict: 'Basic nutritional data available. Add API key for detailed AI analysis.',
          timestamp: Date.now(),
          product: productData,
          analysis: defaultAnalysis,
        });
      }

      // Step 4: Complete
      setCurrentStep('complete');
      await delay(300);

      // Navigate to result
      navigation.replace('Result', { barcode });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      setCurrentStep('error');
      
      // Delay before showing retry option
      await delay(2000);
    }
  };

  const createDefaultAnalysis = (product: Product): AIAnalysis => {
    // Simple heuristic-based analysis when no API key
    const nutriments = product.nutriments;
    let rating = 5;
    
    // Basic scoring
    if (nutriments.fiber_100g && nutriments.fiber_100g >= 3) rating += 1;
    if (nutriments.fiber_100g && nutriments.fiber_100g >= 6) rating += 1;
    if (nutriments.sugars_100g && nutriments.sugars_100g <= 5) rating += 1;
    if (nutriments.sugars_100g && nutriments.sugars_100g >= 15) rating -= 1;
    if (nutriments.saturated_fat_100g && nutriments.saturated_fat_100g <= 1.5) rating += 0.5;
    if (nutriments.saturated_fat_100g && nutriments.saturated_fat_100g >= 5) rating -= 1;
    
    rating = Math.max(1, Math.min(10, Math.round(rating)));
    
    return {
      overall_rating: rating,
      verdict: 'Nutritional data available. Add your Groq API key for detailed AI analysis.',
      benefits: [],
      harms: [],
      parameter_context: {},
    };
  };

  const delay = (ms: number): Promise<void> => {
    return new Promise((resolve) => setTimeout(resolve, ms));
  };

  const handleRetry = () => {
    setError(null);
    setCurrentStep('scanning');
    navigation.goBack();
  };

  const stepConfig = stepConfigs[currentStep];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text style={styles.stepIcon}>{stepConfig.icon}</Text>
        
        <Text style={[styles.stepLabel, { color: theme.colors.onBackground }]}>
          {stepConfig.label}
        </Text>
        
        <Text style={[styles.stepDescription, { color: theme.colors.onSurfaceVariant }]}>
          {stepConfig.description}
        </Text>
        
        {barcode && (
          <Text style={[styles.barcode, { color: theme.colors.onSurfaceVariant }]}>
            Barcode: {barcode}
          </Text>
        )}

        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Animated.View
              style={[
                styles.progressBar,
                {
                  backgroundColor: currentStep === 'error' ? Colors.error : theme.colors.primary,
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        </View>

        {/* Step indicators */}
        <View style={styles.stepsContainer}>
          {(['scanning', 'fetching', 'analyzing'] as LoadingStep[]).map((step) => (
            <View
              key={step}
              style={[
                styles.stepDot,
                {
                  backgroundColor:
                    getStepProgress(currentStep) >= getStepProgress(step)
                      ? theme.colors.primary
                      : theme.colors.surfaceVariant,
                },
              ]}
            >
              <Text style={styles.stepDotText}>{stepConfigs[step].icon}</Text>
            </View>
          ))}
        </View>

        {error && (
          <View style={[styles.errorContainer, { backgroundColor: `${Colors.error}15` }]}>
            <Text style={styles.errorText}>{error}</Text>
            <Text
              style={[styles.retryText, { color: theme.colors.primary }]}
              onPress={handleRetry}
            >
              Tap to go back and retry
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  stepIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  stepLabel: {
    fontSize: FontSize.xxl,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  stepDescription: {
    fontSize: FontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  barcode: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.lg,
  },
  progressContainer: {
    width: '80%',
    marginBottom: Spacing.lg,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  stepsContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  stepDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotText: {
    fontSize: 18,
  },
  errorContainer: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: 12,
    maxWidth: 300,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  retryText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    textAlign: 'center',
  },
});