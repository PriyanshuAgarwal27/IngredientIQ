import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Linking } from 'react-native';
import {
  Text,
  useTheme,
  IconButton,
  TextInput,
  Button,
  Divider,
  List,
  Switch,
  Surface,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, AIModel } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { useHistory } from '../contexts/HistoryContext';
import { useAppTheme } from '../contexts/ThemeContext';
import { GROQ_MODELS, validateApiKey } from '../services/groqAnalysis';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

type SettingsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

export const SettingsScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<SettingsScreenNavigationProp>();
  const { settings, setApiKey, setBackendProxyUrl, setSelectedModel, resetSettings, hasApiKey } = useSettings();
  const { clearHistory, history } = useHistory();
  const { themeMode, setThemeMode, isDarkMode } = useAppTheme();
  
  const [apiKey, setApiKeyState] = useState(settings.groqApiKey);
  const [backendProxyUrl, setBackendProxyUrlState] = useState(settings.backendProxyUrl);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveApiKey = async () => {
    if (apiKey && !validateApiKey(apiKey)) {
      Alert.alert('Invalid API Key', 'Please enter a valid Groq API key. It should start with "gsk_" or be a valid API key format.');
      return;
    }
    
    setIsSaving(true);
    try {
      await setApiKey(apiKey);
      Alert.alert('Success', 'API key saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save API key. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBackendUrl = async () => {
    setIsSaving(true);
    try {
      await setBackendProxyUrl(backendProxyUrl);
      Alert.alert('Success', 'Backend proxy URL saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save backend URL. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectModel = async (model: AIModel) => {
    await setSelectedModel(model);
  };

  const handleClearHistory = () => {
    if (history.length === 0) {
      Alert.alert('No History', 'There are no items in your scan history.');
      return;
    }

    Alert.alert(
      'Clear Scan History',
      `Are you sure you want to clear all ${history.length} items from your scan history? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearHistory();
              Alert.alert('Success', 'Scan history cleared successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear scan history. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default? This will remove your API key and all preferences.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetSettings();
              setApiKeyState('');
              setBackendProxyUrlState('');
              Alert.alert('Success', 'Settings reset to defaults.');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset settings. Please try again.');
            }
          },
        },
      ]
    );
  };

  const openGroqConsole = () => {
    Linking.openURL('https://console.groq.com/keys');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <IconButton icon="close" onPress={() => navigation.goBack()} />
        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>
          Settings
        </Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* API Key Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            AI Configuration
          </Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              mode="outlined"
              label="Groq API Key"
              value={apiKey}
              onChangeText={setApiKeyState}
              secureTextEntry={!showApiKey}
              placeholder="gsk_..."
              right={
                <TextInput.Icon
                  icon={showApiKey ? 'eye-off' : 'eye'}
                  onPress={() => setShowApiKey(!showApiKey)}
                />
              }
              left={<TextInput.Icon icon="key" />}
            />
            <Text style={[styles.helperText, { color: theme.colors.onSurfaceVariant }]}>
              Get a free API key from Groq Console. Without an API key, basic nutritional data will still be available.
            </Text>
            <View style={styles.buttonRow}>
              <Button
                mode="contained"
                onPress={handleSaveApiKey}
                loading={isSaving}
                disabled={isSaving || apiKey === settings.groqApiKey}
                style={styles.button}
              >
                Save API Key
              </Button>
              <Button
                mode="outlined"
                onPress={openGroqConsole}
                style={styles.button}
              >
                Get API Key
              </Button>
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Model Selection */}
          <Text style={[styles.label, { color: theme.colors.onSurface }]}>
            AI Model
          </Text>
          {GROQ_MODELS.map((model) => (
            <List.Item
              key={model.id}
              title={model.name}
              description={model.description}
              onPress={() => handleSelectModel(model.id)}
              left={(props) => (
                <List.Icon
                  {...props}
                  icon={settings.selectedModel === model.id ? 'radiobox-marked' : 'radiobox-blank'}
                  color={theme.colors.primary}
                />
              )}
              style={styles.listItem}
            />
          ))}
        </Surface>

        {/* Backend Proxy Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Advanced (Optional)
          </Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              mode="outlined"
              label="Backend Proxy URL"
              value={backendProxyUrl}
              onChangeText={setBackendProxyUrlState}
              placeholder="https://your-proxy.vercel.app/api/groq"
              left={<TextInput.Icon icon="server" />}
            />
            <Text style={[styles.helperText, { color: theme.colors.onSurfaceVariant }]}>
              For production, use a serverless proxy (e.g., Vercel Edge Function) to avoid exposing your API key on the client.
            </Text>
            <Button
              mode="outlined"
              onPress={handleSaveBackendUrl}
              loading={isSaving}
              disabled={isSaving || backendProxyUrl === settings.backendProxyUrl}
              style={styles.button}
            >
              Save Proxy URL
            </Button>
          </View>
        </Surface>

        {/* Appearance Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Appearance
          </Text>
          
          <List.Item
            title="Dark Mode"
            description="Use dark theme"
            left={(props) => <List.Icon {...props} icon="brightness-6" />}
            right={() => (
              <Switch
                value={isDarkMode}
                onValueChange={(value) => setThemeMode(value ? 'dark' : 'light')}
              />
            )}
            style={styles.listItem}
          />
        </Surface>

        {/* Data Management Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Data Management
          </Text>
          
          <List.Item
            title="Clear Scan History"
            description={`${history.length} items stored`}
            left={(props) => <List.Icon {...props} icon="delete" color={Colors.error} />}
            onPress={handleClearHistory}
            style={styles.listItem}
          />
          
          <Divider style={styles.divider} />
          
          <List.Item
            title="Reset All Settings"
            description="Restore default settings"
            left={(props) => <List.Icon {...props} icon="restore" color={Colors.error} />}
            onPress={handleResetSettings}
            style={styles.listItem}
          />
        </Surface>

        {/* About Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            About
          </Text>
          
          <List.Item
            title="IngredientIQ"
            description="Version 1.0.0"
            left={(props) => <List.Icon {...props} icon="information" />}
            style={styles.listItem}
          />
          
          <Divider style={styles.divider} />
          
          <List.Item
            title="Privacy Policy"
            description="View our privacy policy"
            left={(props) => <List.Icon {...props} icon="shield-account" />}
            onPress={() => Linking.openURL('https://example.com/privacy')}
            style={styles.listItem}
          />
          
          <List.Item
            title="Open Food Facts"
            description="Product data source"
            left={(props) => <List.Icon {...props} icon="food-apple" />}
            onPress={() => Linking.openURL('https://world.openfoodfacts.org')}
            style={styles.listItem}
          />
          
          <List.Item
            title="Groq AI"
            description="AI analysis provider"
            left={(props) => <List.Icon {...props} icon="chip" />}
            onPress={() => Linking.openURL('https://console.groq.com')}
            style={styles.listItem}
          />
        </Surface>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  },
  scrollView: {
    flex: 1,
  },
  section: {
    margin: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  inputContainer: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: '500',
    marginBottom: Spacing.sm,
  },
  helperText: {
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  button: {
    flex: 1,
  },
  listItem: {
    paddingVertical: Spacing.xs,
  },
  divider: {
    marginVertical: Spacing.md,
  },
  bottomPadding: {
    height: 100,
  },
});