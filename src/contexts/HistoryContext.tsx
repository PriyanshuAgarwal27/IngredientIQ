import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScanHistoryItem } from '../types';

// Storage key
const HISTORY_STORAGE_KEY = 'scan_history';
const MAX_HISTORY_ITEMS = 50;

// Action types
type HistoryAction =
  | { type: 'LOAD_HISTORY'; payload: ScanHistoryItem[] }
  | { type: 'ADD_ITEM'; payload: ScanHistoryItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'CLEAR_HISTORY' };

// State interface
interface HistoryState {
  history: ScanHistoryItem[];
  isLoaded: boolean;
}

// Initial state
const initialState: HistoryState = {
  history: [],
  isLoaded: false,
};

// Reducer
const historyReducer = (state: HistoryState, action: HistoryAction): HistoryState => {
  switch (action.type) {
    case 'LOAD_HISTORY':
      return { ...state, history: action.payload, isLoaded: true };
    case 'ADD_ITEM':
      // Add new item at the beginning, limit to MAX_HISTORY_ITEMS
      const newHistory = [action.payload, ...state.history].slice(0, MAX_HISTORY_ITEMS);
      return { ...state, history: newHistory };
    case 'REMOVE_ITEM':
      return {
        ...state,
        history: state.history.filter((item) => item.id !== action.payload),
      };
    case 'CLEAR_HISTORY':
      return { ...state, history: [] };
    default:
      return state;
  }
};

// Context interface
interface HistoryContextType {
  history: ScanHistoryItem[];
  isLoaded: boolean;
  addToHistory: (item: ScanHistoryItem) => Promise<void>;
  removeFromHistory: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  getItemByBarcode: (barcode: string) => ScanHistoryItem | undefined;
}

// Create context
const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

// Provider component
interface HistoryProviderProps {
  children: ReactNode;
}

export const HistoryProvider: React.FC<HistoryProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(historyReducer, initialState);

  // Load history from AsyncStorage on mount
  useEffect(() => {
    loadHistory();
  }, []);

  // Save history to AsyncStorage whenever it changes
  useEffect(() => {
    if (state.isLoaded) {
      saveHistory(state.history);
    }
  }, [state.history, state.isLoaded]);

  const loadHistory = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (storedHistory) {
        const parsed = JSON.parse(storedHistory) as ScanHistoryItem[];
        // Validate items
        const validItems = parsed.filter(
          (item) =>
            item.id &&
            item.barcode &&
            item.timestamp &&
            typeof item.timestamp === 'number'
        );
        dispatch({ type: 'LOAD_HISTORY', payload: validItems });
      } else {
        dispatch({ type: 'LOAD_HISTORY', payload: [] });
      }
    } catch (error) {
      console.error('Error loading scan history:', error);
      dispatch({ type: 'LOAD_HISTORY', payload: [] });
    }
  };

  const saveHistory = async (history: ScanHistoryItem[]) => {
    try {
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving scan history:', error);
    }
  };

  const addToHistory = async (item: ScanHistoryItem): Promise<void> => {
    try {
      // Check if this barcode is already in history (update instead of duplicate)
      const existingIndex = state.history.findIndex((h) => h.barcode === item.barcode);
      
      if (existingIndex !== -1) {
        // Remove the old entry
        const updatedHistory = [...state.history];
        updatedHistory.splice(existingIndex, 1);
        // Add the new entry at the beginning
        updatedHistory.unshift({ ...item, timestamp: Date.now() });
        dispatch({ type: 'LOAD_HISTORY', payload: updatedHistory });
      } else {
        dispatch({ type: 'ADD_ITEM', payload: { ...item, timestamp: Date.now() } });
      }
    } catch (error) {
      console.error('Error adding to history:', error);
      throw new Error('Failed to add to scan history');
    }
  };

  const removeFromHistory = async (id: string): Promise<void> => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  };

  const clearHistory = async (): Promise<void> => {
    dispatch({ type: 'CLEAR_HISTORY' });
  };

  const getItemByBarcode = (barcode: string): ScanHistoryItem | undefined => {
    return state.history.find((item) => item.barcode === barcode);
  };

  const value: HistoryContextType = {
    history: state.history,
    isLoaded: state.isLoaded,
    addToHistory,
    removeFromHistory,
    clearHistory,
    getItemByBarcode,
  };

  return (
    <HistoryContext.Provider value={value}>
      {children}
    </HistoryContext.Provider>
  );
};

// Custom hook to use history
export const useHistory = (): HistoryContextType => {
  const context = useContext(HistoryContext);
  if (context === undefined) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
};