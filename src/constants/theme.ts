import { MD3LightTheme, MD3DarkTheme, configureFonts } from 'react-native-paper';

const fontConfig = {
  displayLarge: { fontFamily: 'System', fontWeight: '700' as const },
  displayMedium: { fontFamily: 'System', fontWeight: '700' as const },
  displaySmall: { fontFamily: 'System', fontWeight: '700' as const },
  headlineLarge: { fontFamily: 'System', fontWeight: '600' as const },
  headlineMedium: { fontFamily: 'System', fontWeight: '600' as const },
  headlineSmall: { fontFamily: 'System', fontWeight: '600' as const },
  titleLarge: { fontFamily: 'System', fontWeight: '600' as const },
  titleMedium: { fontFamily: 'System', fontWeight: '500' as const },
  titleSmall: { fontFamily: 'System', fontWeight: '500' as const },
  bodyLarge: { fontFamily: 'System', fontWeight: '400' as const },
  bodyMedium: { fontFamily: 'System', fontWeight: '400' as const },
  bodySmall: { fontFamily: 'System', fontWeight: '400' as const },
  labelLarge: { fontFamily: 'System', fontWeight: '500' as const },
  labelMedium: { fontFamily: 'System', fontWeight: '500' as const },
  labelSmall: { fontFamily: 'System', fontWeight: '500' as const },
};

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#00897B',
    primaryContainer: '#B2DFDB',
    secondary: '#FFB300',
    secondaryContainer: '#FFE082',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    surfaceVariant: '#E8E8E8',
    error: '#D32F2F',
    errorContainer: '#FFCDD2',
    onPrimary: '#FFFFFF',
    onSecondary: '#000000',
    onBackground: '#212121',
    onSurface: '#212121',
    onSurfaceVariant: '#757575',
    onError: '#FFFFFF',
    outline: '#BDBDBD',
    elevation: {
      level0: 'transparent',
      level1: '#FFFFFF',
      level2: '#F5F5F5',
      level3: '#EEEEEE',
      level4: '#E0E0E0',
      level5: '#BDBDBD',
    },
  },
  fonts: configureFonts({ config: fontConfig }),
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#4DB6AC',
    primaryContainer: '#00695C',
    secondary: '#FFD54F',
    secondaryContainer: '#FF8F00',
    background: '#121212',
    surface: '#1E1E1E',
    surfaceVariant: '#2C2C2C',
    error: '#EF5350',
    errorContainer: '#C62828',
    onPrimary: '#000000',
    onSecondary: '#000000',
    onBackground: '#FAFAFA',
    onSurface: '#FAFAFA',
    onSurfaceVariant: '#BDBDBD',
    onError: '#000000',
    outline: '#757575',
    elevation: {
      level0: 'transparent',
      level1: '#1E1E1E',
      level2: '#232323',
      level3: '#282828',
      level4: '#2C2C2C',
      level5: '#323232',
    },
  },
  fonts: configureFonts({ config: fontConfig }),
};

export const Colors = {
  // Primary colors
  primary: '#00897B',
  primaryLight: '#4DB6AC',
  primaryDark: '#00695C',
  
  // Secondary colors
  secondary: '#FFB300',
  secondaryLight: '#FFE082',
  secondaryDark: '#FF8F00',
  
  // Semantic colors
  success: '#4CAF50',
  successLight: '#81C784',
  successDark: '#388E3C',
  
  warning: '#FF9800',
  warningLight: '#FFB74D',
  warningDark: '#F57C00',
  
  error: '#FF5722',
  errorLight: '#FF8A65',
  errorDark: '#E64A19',
  
  // Neutral colors
  white: '#FFFFFF',
  black: '#000000',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',
  
  // Background colors
  backgroundLight: '#F5F5F5',
  backgroundDark: '#121212',
  surfaceLight: '#FFFFFF',
  surfaceDark: '#1E1E1E',
  
  // Rating colors
  ratingExcellent: '#4CAF50',
  ratingGood: '#8BC34A',
  ratingModerate: '#FFB300',
  ratingPoor: '#FF9800',
  ratingBad: '#FF5722',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 9999,
};

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 48,
};