import { Colors } from '../constants/theme';

/**
 * Gets the color for a nutrition value based on health guidelines
 * Higher values are bad for: fat, saturated fat, sugars, salt, sodium, energy
 * Higher values are good for: fiber, proteins
 */
export const getNutritionValueColor = (
  nutrient: string,
  value: number | undefined
): string => {
  if (value === undefined || value === null) {
    return Colors.gray500;
  }

  const highIsBad = [
    'fat_100g',
    'saturated_fat_100g',
    'carbohydrates_100g',
    'sugars_100g',
    'salt_100g',
    'sodium_100g',
    'energy_kcal_100g',
    'energy_kj_100g',
  ];

  const highIsGood = ['fiber_100g', 'fiber', 'proteins_100g', 'proteins'];

  if (highIsBad.includes(nutrient)) {
    if (value <= 3) return Colors.success;
    if (value <= 10) return Colors.successLight;
    if (value <= 20) return Colors.warning;
    if (value <= 30) return Colors.warningLight;
    return Colors.error;
  }

  if (highIsGood.includes(nutrient)) {
    if (value >= 5) return Colors.success;
    if (value >= 3) return Colors.successLight;
    if (value >= 1.5) return Colors.warning;
    return Colors.warningLight;
  }

  return Colors.gray500;
};

/**
 * Gets a rating color based on the overall health rating (1-10)
 */
export const getRatingColor = (rating: number): string => {
  if (rating >= 8) return Colors.ratingExcellent;
  if (rating >= 6) return Colors.ratingGood;
  if (rating >= 4) return Colors.ratingModerate;
  if (rating >= 2) return Colors.ratingPoor;
  return Colors.ratingBad;
};

/**
 * Gets a description for a rating
 */
export const getRatingLabel = (rating: number): string => {
  if (rating >= 8) return 'Excellent';
  if (rating >= 6) return 'Good';
  if (rating >= 4) return 'Moderate';
  if (rating >= 2) return 'Poor';
  return 'Bad';
};

/**
 * Gets the background color for a rating badge
 */
export const getRatingBackgroundColor = (rating: number): string => {
  const color = getRatingColor(rating);
  return `${color}20`; // 20% opacity
};

/**
 * Formats a nutrition value with its unit
 */
export const formatNutritionValue = (
  value: number | undefined,
  unit: string
): string => {
  if (value === undefined || value === null) {
    return `N/A ${unit}`;
  }
  return `${value.toFixed(1)} ${unit}`;
};

/**
 * Gets labels for nutrition chart
 */
export const getNutritionLabel = (key: string): string => {
  const labels: Record<string, string> = {
    energy_kcal_100g: 'Energy',
    fat_100g: 'Fat',
    saturated_fat_100g: 'Sat. Fat',
    carbohydrates_100g: 'Carbs',
    sugars_100g: 'Sugars',
    fiber_100g: 'Fibre',
    proteins_100g: 'Protein',
    salt_100g: 'Salt',
    sodium_100g: 'Sodium',
  };
  return labels[key] || key;
};

/**
 * Gets units for nutrition values
 */
export const getNutritionUnit = (key: string): string => {
  if (key.includes('energy') && key.includes('kj')) return 'kJ';
  if (key.includes('energy')) return 'kcal';
  if (key.includes('sodium')) return 'mg';
  return 'g';
};