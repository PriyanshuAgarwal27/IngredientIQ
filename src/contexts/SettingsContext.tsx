import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { AIModel, Settings } from '../types';

// Secure storage keys
const STORAGE_KEYS = {
  GROQ_API_KEY: 'groq_api_key',
  BACKEND_PROXY_URL: 'backend_proxy_url',
  SELECTED_MODEL: 'selected_model',
} as const;

// Action types
type SettingsAction =
  | { type: 'SET_API_KEY'; payload: string }
  | { type: 'SET_BACKEND_PROXY_URL'; payload: string }
  | { type: 'SET_SELECTED_MODEL'; payload: AIModel }
  | { type: 'LOAD_SETTINGS'; payload: Partial<Settings> }
  | { type: 'RESET_SETTINGS' };

// State interface
interface SettingsState {
  groqApiKey: string;
  backendProxyUrl: string;
  selectedModel: AIModel;
  isLoaded: boolean;
}

// Initial state
const initialState: SettingsState = {
  groqApiKey: '',
  backendProxyUrl: '',
  selectedModel: 'llama-3.1-8b-instant',
  isLoaded: false,
};

// Reducer
const settingsReducer = (state: SettingsState, action: SettingsAction): SettingsState => {
  switch (action.type) {
    case 'SET_API_KEY':
      return { ...state, groqApiKey: action.payload };
    case 'SET_BACKEND_PROXY_URL':
      return { ...state, backendProxyUrl: action.payload };
    case 'SET_SELECTED_MODEL':
      return { ...state, selectedModel: action.payload };
    case 'LOAD_SETTINGS':
      return { ...state, ...action.payload, isLoaded: true };
    case 'RESET_SETTINGS':
      return { ...initialState, isLoaded: true };
    default:
      return state;
  }
};

// Context interface
interface SettingsContextType {
  settings: SettingsState;
  setApiKey: (apiKey: string) => Promise<void>;
  setBackendProxyUrl: (url: string) => Promise<void>;
  setSelectedModel: (model: AIModel) => Promise<void>;
  resetSettings: () => Promise<void>;
  hasApiKey: boolean;
}

// Create context
const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Provider component
interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, dispatch] = useReducer(settingsReducer, initialState);

  // Load settings from secure storage on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [apiKey, backendUrl, model] = await Promise.all([
        SecureStore.getItemAsync(STORAGE_KEYS.GROQ_API_KEY),
        SecureStore.getItemAsync(STORAGE_KEYS.BACKEND_PROXY_URL),
        SecureStore.getItemAsync(STORAGE_KEYS.SELECTED_MODEL),
      ]);

      dispatch({
        type: 'LOAD_SETTINGS',
        payload: {
          groqApiKey: apiKey || '',
          backendProxyUrl: backendUrl || '',
          selectedModel: (model as AIModel) || 'llama-3.1-8b-instant',
        },
      });
    } catch (error) {
      console.error('Error loading settings:', error);
      dispatch({ type: 'LOAD_SETTINGS', payload: {} });
    }
  };

  const setApiKey = async (apiKey: string): Promise<void> => {
    try {
      if (apiKey) {
        await SecureStore.setItemAsync(STORAGE_KEYS.GROQ_API_KEY, apiKey);
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.GROQ_API_KEY);
      }
      dispatch({ type: 'SET_API_KEY', payload: apiKey });
    } catch (error) {
      console.error('Error saving API key:', error);
      throw new Error('Failed to save API key securely');
    }
  };

  const setBackendProxyUrl = async (url: string): Promise<void> => {
    try {
      if (url) {
        await SecureStore.setItemAsync(STORAGE_KEYS.BACKEND_PROXY_URL, url);
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.BACKEND_PROXY_URL);
      }
      dispatch({ type: 'SET_BACKEND_PROXY_URL', payload: url });
    } catch (error) {
      console.error('Error saving backend URL:', error);
      throw new Error('Failed to save backend URL');
    }
  };

  const setSelectedModel = async (model: AIModel): Promise<void> => {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.SELECTED_MODEL, model);
      dispatch({ type: 'SET_SELECTED_MODEL', payload: model });
    } catch (error) {
      console.error('Error saving model selection:', error);
      throw new Error('Failed to save model selection');
    }
  };

  const resetSettings = async (): Promise<void> => {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(STORAGE_KEYS.GROQ_API_KEY),
        SecureStore.deleteItemAsync(STORAGE_KEYS.BACKEND_PROXY_URL),
        SecureStore.deleteItemAsync(STORAGE_KEYS.SELECTED_MODEL),
      ]);
      dispatch({ type: 'RESET_SETTINGS' });
    } catch (error) {
      console.error('Error resetting settings:', error);
      throw new Error('Failed to reset settings');
    }
  };

  const value: SettingsContextType = {
    settings,
    setApiKey,
    setBackendProxyUrl,
    setSelectedModel,
    resetSettings,
    hasApiKey: settings.groqApiKey.length > 0,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

// Custom hook to use settings
export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};