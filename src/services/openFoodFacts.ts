import axios from 'axios';
import { Product } from '../types';

const OPEN_FOOD_FACTS_BASE_URL = 'https://world.openfoodfacts.org/api/v2/product';

/**
 * Fetches product data from Open Food Facts API
 * @param barcode - The product barcode (EAN-13, UPC, etc.)
 * @returns Product data if found, null if not found
 */
export const fetchProductByBarcode = async (
  barcode: string
): Promise<Product | null> => {
  try {
    const response = await axios.get(`${OPEN_FOOD_FACTS_BASE_URL}/${barcode}.json`, {
      params: {
        fields: 'code,product_name,brands,image_url,image_front_url,ingredients_text,additives_tags,nutriments,serving_size',
      },
      headers: {
        'User-Agent': 'IngredientIQ/1.0 (Mobile App)',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });

    if (response.data.status === 1 && response.data.product) {
      return transformProductData(response.data.product);
    }

    return null;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        console.log('Product not found in Open Food Facts');
        return null;
      }
      console.error('Open Food Facts API error:', error.message);
    } else {
      console.error('Unknown error fetching product:', error);
    }
    throw error;
  }
};

/**
 * Transforms API response to our Product interface
 */
const transformProductData = (apiProduct: Record<string, unknown>): Product => {
  return {
    code: apiProduct.code as string,
    product_name: (apiProduct.product_name as string) || 'Unknown Product',
    brands: (apiProduct.brands as string) || 'Unknown Brand',
    image_url: (apiProduct.image_url as string) || '',
    image_front_url: (apiProduct.image_front_url as string) || '',
    ingredients_text: (apiProduct.ingredients_text as string) || '',
    additives_tags: (apiProduct.additives_tags as string[]) || [],
    nutriments: transformNutriments(apiProduct.nutriments as Record<string, unknown>),
    serving_size: apiProduct.serving_size as string | undefined,
  };
};

/**
 * Transforms nutriments from API format to our format
 */
const transformNutriments = (
  apiNutriments: Record<string, unknown>
): Product['nutriments'] => {
  const nutriments: Product['nutriments'] = {};
  
  const mappings: [string, string][] = [
    ['energy-kj_100g', 'energy_kj_100g'],
    ['energy-kcal_100g', 'energy_kcal_100g'],
    ['fat_100g', 'fat_100g'],
    ['saturated-fat_100g', 'saturated_fat_100g'],
    ['carbohydrates_100g', 'carbohydrates_100g'],
    ['sugars_100g', 'sugars_100g'],
    ['fiber_100g', 'fiber_100g'],
    ['proteins_100g', 'proteins_100g'],
    ['salt_100g', 'salt_100g'],
    ['sodium_100g', 'sodium_100g'],
    // Per serving
    ['energy-kj_serving', 'energy_kj_serving'],
    ['energy-kcal_serving', 'energy_kcal_serving'],
    ['fat_serving', 'fat_serving'],
    ['saturated-fat_serving', 'saturated_fat_serving'],
    ['carbohydrates_serving', 'carbohydrates_serving'],
    ['sugars_serving', 'sugars_serving'],
    ['fiber_serving', 'fiber_serving'],
    ['proteins_serving', 'proteins_serving'],
    ['salt_serving', 'salt_serving'],
    ['sodium_serving', 'sodium_serving'],
  ];

  for (const [apiKey, ourKey] of mappings) {
    if (apiNutriments[apiKey] !== undefined) {
      const value = apiNutriments[apiKey];
      if (typeof value === 'number' || !isNaN(Number(value))) {
        (nutriments as Record<string, unknown>)[ourKey] = Number(value);
      }
    }
  }

  return nutriments;
};

/**
 * Gets the image URL for a product, preferring front image
 */
export const getProductImageUrl = (product: Product): string => {
  return product.image_front_url || product.image_url || '';
};

/**
 * Formats nutriments for AI analysis
 */
export const formatNutrimentsForAI = (nutriments: Product['nutriments']): Record<string, number | undefined> => {
  return {
    energy_kcal: nutriments.energy_kcal_100g,
    fat: nutriments.fat_100g,
    saturated_fat: nutriments.saturated_fat_100g,
    carbohydrates: nutriments.carbohydrates_100g,
    sugars: nutriments.sugars_100g,
    fiber: nutriments.fiber_100g,
    proteins: nutriments.proteins_100g,
    salt: nutriments.salt_100g,
    sodium: nutriments.sodium_100g,
  };
};