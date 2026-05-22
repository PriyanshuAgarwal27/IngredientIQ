// Product types from Open Food Facts API
export interface ProductImage {
  url: string;
  sizes: string[];
}

export interface Product {
  code: string;
  product_name: string;
  brands: string;
  image_url: string;
  image_front_url: string;
  ingredients_text: string;
  additives_tags?: string[];
  nutriments: Nutriments;
  serving_size?: string;
}

export interface Nutriments {
  energy_kj_100g?: number;
  energy_kcal_100g?: number;
  fat_100g?: number;
  saturated_fat_100g?: number;
  carbohydrates_100g?: number;
  sugars_100g?: number;
  fiber_100g?: number;
  proteins_100g?: number;
  salt_100g?: number;
  sodium_100g?: number;
  
  // Per serving
  energy_kj_serving?: number;
  energy_kcal_serving?: number;
  fat_serving?: number;
  saturated_fat_serving?: number;
  carbohydrates_serving?: number;
  sugars_serving?: number;
  fiber_serving?: number;
  proteins_serving?: number;
  salt_serving?: number;
  sodium_serving?: number;
}

// AI Analysis types
export interface AIAnalysis {
  overall_rating: number;
  verdict: string;
  benefits: string[];
  harms: string[];
  parameter_context: ParameterContext;
}

export interface ParameterContext {
  sugar?: string;
  saturated_fat?: string;
  sodium?: string;
  fiber?: string;
  additives?: string;
  fat?: string;
  carbohydrates?: string;
  proteins?: string;
  energy?: string;
}

export interface AIBenefitHarm {
  label: string;
  description: string;
}

// Scan History types
export interface ScanHistoryItem {
  id: string;
  barcode: string;
  productName: string;
  brand: string;
  imageUrl: string;
  rating: number;
  verdict: string;
  timestamp: number;
  product: Product;
  analysis: AIAnalysis;
}

// Settings types
export type AIModel = 'llama-3.1-8b-instant' | 'mixtral-8x7b-32768';

export interface Settings {
  groqApiKey: string;
  backendProxyUrl: string;
  selectedModel: AIModel;
}

export interface LoadingState {
  isLoading: boolean;
  step: LoadingStep;
  error: string | null;
}

export type LoadingStep = 'scanning' | 'fetching' | 'analyzing' | 'complete' | 'error';

// Navigation types
export type RootStackParamList = {
  Splash: undefined;
  Scanner: undefined;
  Loading: { barcode: string };
  Result: { barcode: string };
  Settings: undefined;
  History: undefined;
};

// Chart data types
export interface ChartDataItem {
  label: string;
  value: number;
  color: string;
}