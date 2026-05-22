import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Linking,
} from 'react-native';
import { Text, useTheme, IconButton, SegmentedButtons } from 'react-native-paper';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Product, AIAnalysis } from '../types';
import { useHistory } from '../contexts/HistoryContext';
import { fetchProductByBarcode, getProductImageUrl } from '../services/openFoodFacts';
import { RatingBadge } from '../components/RatingBadge';
import { ExpandableSection } from '../components/ExpandableSection';
import { NutritionChart } from '../components/NutritionChart';
import { IngredientsList } from '../components/IngredientItem';
import { ShareButton } from '../components/ShareButton';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';
import { getOpenFoodFactsReportUrl } from '../utils/shareUtils';

type ResultScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Result'>;
type ResultScreenRouteProp = RouteProp<RootStackParamList, 'Result'>;

const { width: screenWidth } = Dimensions.get('window');

export const ResultScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<ResultScreenNavigationProp>();
  const route = useRoute<ResultScreenRouteProp>();
  const { history, getItemByBarcode } = useHistory();
  
  const { barcode } = route.params;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [isPerServing, setIsPerServing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProductData();
  }, []);

  const loadProductData = async () => {
    try {
      // First try to get from history
      const historyItem = getItemByBarcode(barcode);
      if (historyItem) {
        setProduct(historyItem.product);
        setAnalysis(historyItem.analysis);
        setLoading(false);
        return;
      }

      // Otherwise fetch from API
      const productData = await fetchProductByBarcode(barcode);
      if (productData) {
        setProduct(productData);
      }
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  const openReportUrl = () => {
    const url = getOpenFoodFactsReportUrl(barcode);
    Linking.openURL(url);
  };

  const openSettings = () => {
    navigation.navigate('Settings');
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LoadingSpinner message="Loading product data..." />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.colors.background }]}>
        <Text style={styles.errorIcon}>❌</Text>
        <Text style={[styles.errorTitle, { color: theme.colors.onBackground }]}>
          Product Not Found
        </Text>
        <Text style={[styles.errorText, { color: theme.colors.onSurfaceVariant }]}>
          This barcode was not found in the Open Food Facts database.
        </Text>
        <Text
          style={[styles.linkText, { color: theme.colors.primary }]}
          onPress={openReportUrl}
        >
          Help us by adding this product to Open Food Facts
        </Text>
      </View>
    );
  }

  const imageUrl = getProductImageUrl(product);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]} numberOfLines={1}>
          Product Analysis
        </Text>
        <IconButton icon="cog" onPress={openSettings} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Product Info */}
        <View style={styles.productInfo}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode="contain" />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Text style={styles.placeholderText}>📷</Text>
            </View>
          )}
          <View style={styles.productDetails}>
            <Text style={[styles.productName, { color: theme.colors.onSurface }]} numberOfLines={2}>
              {product.product_name}
            </Text>
            {product.brands && (
              <Text style={[styles.brandName, { color: theme.colors.onSurfaceVariant }]}>
                {product.brands}
              </Text>
            )}
            <Text style={[styles.barcode, { color: theme.colors.onSurfaceVariant }]}>
              Barcode: {barcode}
            </Text>
          </View>
        </View>

        {/* Rating Section */}
        {analysis && (
          <View style={[styles.ratingSection, { backgroundColor: theme.colors.surface }]}>
            <RatingBadge rating={analysis.overall_rating} size="large" showLabel />
            <Text style={[styles.verdict, { color: theme.colors.onSurface }]}>
              {analysis.verdict}
            </Text>
          </View>
        )}

        {/* Benefits Section */}
        {analysis && analysis.benefits.length > 0 && (
          <ExpandableSection
            title="Benefits"
            icon="check-circle"
            iconColor={Colors.success}
            initiallyExpanded
            badge={analysis.benefits.length}
            badgeColor={`${Colors.success}30`}
          >
            {analysis.benefits.map((benefit, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listIcon}>✅</Text>
                <Text style={[styles.listText, { color: theme.colors.onSurface }]}>{benefit}</Text>
              </View>
            ))}
          </ExpandableSection>
        )}

        {/* Harms Section */}
        {analysis && analysis.harms.length > 0 && (
          <ExpandableSection
            title="Concerns"
            icon="alert-circle"
            iconColor={Colors.error}
            initiallyExpanded
            badge={analysis.harms.length}
            badgeColor={`${Colors.error}30`}
          >
            {analysis.harms.map((harm, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listIcon}>⚠️</Text>
                <Text style={[styles.listText, { color: theme.colors.onSurface }]}>{harm}</Text>
              </View>
            ))}
          </ExpandableSection>
        )}

        {/* Nutrition Chart Section */}
        <View style={[styles.chartSection, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: theme.colors.onSurface }]}>
              Nutritional Values
            </Text>
            <SegmentedButtons
              value={isPerServing ? 'serving' : '100g'}
              onValueChange={(value) => setIsPerServing(value === 'serving')}
              buttons={[
                { value: '100g', label: 'Per 100g' },
                { value: 'serving', label: 'Per Serving' },
              ]}
              style={styles.segmentedButtons}
            />
          </View>
          <NutritionChart product={product} isPerServing={isPerServing} />
        </View>

        {/* Parameter Context Section */}
        {analysis && Object.keys(analysis.parameter_context).length > 0 && (
          <ExpandableSection
            title="Nutritional Context"
            icon="information"
            iconColor={Colors.secondary}
            initiallyExpanded={false}
          >
            {Object.entries(analysis.parameter_context).map(([key, value]) => (
              <View key={key} style={styles.parameterItem}>
                <Text style={[styles.parameterKey, { color: theme.colors.primary }]}>
                  {formatParameterName(key)}
                </Text>
                <Text style={[styles.parameterValue, { color: theme.colors.onSurface }]}>
                  {value}
                </Text>
              </View>
            ))}
          </ExpandableSection>
        )}

        {/* Ingredients Section */}
        <ExpandableSection
          title="Ingredients"
          icon="food-variant"
          iconColor={theme.colors.primary}
          initiallyExpanded={false}
          badge={product.additives_tags?.length || undefined}
          badgeColor={product.additives_tags?.length ? `${Colors.error}30` : undefined}
        >
          <IngredientsList
            ingredients={product.ingredients_text}
            additives={product.additives_tags || []}
          />
        </ExpandableSection>

        {/* Share Section */}
        {analysis && (
          <View style={styles.shareSection}>
            <ShareButton product={product} analysis={analysis} />
          </View>
        )}

        {/* Report Inaccurate Data */}
        <View style={styles.reportSection}>
          <Text
            style={[styles.reportLink, { color: theme.colors.primary }]}
            onPress={openReportUrl}
          >
            🌐 Report inaccurate data on Open Food Facts
          </Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const formatParameterName = (key: string): string => {
  return key
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: Spacing.sm,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  productInfo: {
    flexDirection: 'row',
    padding: Spacing.lg,
    alignItems: 'center',
  },
  productImage: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.gray100,
  },
  placeholderImage: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 40,
  },
  productDetails: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  productName: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  brandName: {
    fontSize: FontSize.md,
    marginBottom: Spacing.xs,
  },
  barcode: {
    fontSize: FontSize.sm,
  },
  ratingSection: {
    alignItems: 'center',
    padding: Spacing.xl,
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  verdict: {
    fontSize: FontSize.lg,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    paddingVertical: Spacing.sm,
  },
  listIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  listText: {
    flex: 1,
    fontSize: FontSize.md,
    lineHeight: 22,
  },
  chartSection: {
    marginHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  chartHeader: {
    marginBottom: Spacing.sm,
  },
  chartTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  segmentedButtons: {
    alignSelf: 'flex-start',
  },
  parameterItem: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray300,
  },
  parameterKey: {
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  parameterValue: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  shareSection: {
    paddingHorizontal: Spacing.md,
  },
  reportSection: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  reportLink: {
    fontSize: FontSize.md,
    textDecorationLine: 'underline',
  },
  bottomPadding: {
    height: 50,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  errorTitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  errorText: {
    fontSize: FontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  linkText: {
    fontSize: FontSize.md,
    textDecorationLine: 'underline',
  },
});