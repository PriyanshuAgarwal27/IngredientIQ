import { Share, Platform } from 'react-native';
import { AIAnalysis } from '../types';

/**
 * Shares the product analysis as text
 */
export const shareProductAnalysis = async (
  productName: string,
  brand: string,
  barcode: string,
  analysis: AIAnalysis
): Promise<boolean> => {
  try {
    const ratingEmoji = getRatingEmoji(analysis.overall_rating);
    
    const shareText = formatShareText(
      productName,
      brand,
      barcode,
      analysis,
      ratingEmoji
    );

    const result = await Share.share({
      message: shareText,
      title: `IngredientIQ Analysis: ${productName}`,
    });

    return result.action === Share.sharedAction;
  } catch (error) {
    console.error('Error sharing:', error);
    return false;
  }
};

/**
 * Formats the share text with all relevant information
 */
const formatShareText = (
  productName: string,
  brand: string,
  barcode: string,
  analysis: AIAnalysis,
  ratingEmoji: string
): string => {
  const lines = [
    `🍽️ ${productName}`,
    brand ? `by ${brand}` : '',
    '',
    `${ratingEmoji} Health Rating: ${analysis.overall_rating}/10`,
    `📝 ${analysis.verdict}`,
    '',
    '✅ Benefits:',
    ...analysis.benefits.map((b) => `  • ${b}`),
    '',
    '⚠️ Concerns:',
    ...analysis.harms.map((h) => `  • ${h}`),
    '',
    '📊 Nutritional context:',
    ...Object.entries(analysis.parameter_context).map(
      ([key, value]) => `  • ${capitalize(key)}: ${value}`
    ),
    '',
    'Scanned with IngredientIQ 🔍',
    `Barcode: ${barcode}`,
  ].filter((line) => line !== '' && line !== null && line !== undefined);

  return lines.join('\n');
};

/**
 * Gets an emoji representation of the rating
 */
const getRatingEmoji = (rating: number): string => {
  if (rating >= 8) return '🟢';
  if (rating >= 6) return '🟡';
  if (rating >= 4) return '🟠';
  if (rating >= 2) return '🟡';
  return '🔴';
};

/**
 * Capitalizes the first letter of a string
 */
const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Gets the Open Food Facts URL for reporting inaccurate data
 */
export const getOpenFoodFactsReportUrl = (barcode: string): string => {
  return `https://world.openfoodfacts.org/${barcode}`;
};

/**
 * Formats a list of ingredients, highlighting additives
 */
export const formatIngredientsList = (
  ingredients: string,
  additives: string[] = []
): string[] => {
  if (!ingredients) return [];
  
  // Split by common separators
  const items = ingredients
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  
  return items.map((item) => {
    // Check if the item is an additive
    const normalizedItem = item.toLowerCase();
    const isAdditive = additives.some(
      (add) => normalizedItem.includes(add.toLowerCase())
    );
    
    return isAdditive ? `⚠️ ${item}` : item;
  });
};