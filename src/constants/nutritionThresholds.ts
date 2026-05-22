// WHO and health organization guidelines for nutrition thresholds
// Values are per 100g for solids, per 100ml for liquids

export interface NutritionThreshold {
  low: number;
  medium: number;
  high: number;
  unit: string;
  description: string;
}

export const nutritionThresholds: Record<string, NutritionThreshold> = {
  energy_kcal: {
    low: 150,
    medium: 300,
    high: 450,
    unit: 'kcal',
    description: 'Energy content per 100g',
  },
  fat: {
    low: 3,
    medium: 10,
    high: 20,
    unit: 'g',
    description: 'Total fat content per 100g',
  },
  saturated_fat: {
    low: 1.5,
    medium: 5,
    high: 10,
    unit: 'g',
    description: 'Saturated fat content per 100g (WHO recommends <10% of total energy)',
  },
  carbohydrates: {
    low: 10,
    medium: 30,
    high: 50,
    unit: 'g',
    description: 'Total carbohydrate content per 100g',
  },
  sugars: {
    low: 5,
    medium: 10,
    high: 15,
    unit: 'g',
    description: 'Added/free sugars per 100g (WHO recommends <25g/day)',
  },
  fiber: {
    low: 1.5,
    medium: 3,
    high: 6,
    unit: 'g',
    description: 'Dietary fiber per 100g (aim for >3g for health benefits)',
  },
  proteins: {
    low: 2,
    medium: 5,
    high: 10,
    unit: 'g',
    description: 'Protein content per 100g',
  },
  salt: {
    low: 0.3,
    medium: 1,
    high: 1.5,
    unit: 'g',
    description: 'Salt content per 100g (WHO recommends <5g/day sodium)',
  },
  sodium: {
    low: 120,
    medium: 400,
    high: 600,
    unit: 'mg',
    description: 'Sodium content per 100g (WHO recommends <2000mg/day)',
  },
};

// Color coding based on thresholds
export const getNutritionColor = (nutrient: string, value: number | undefined): string => {
  if (value === undefined) return '#9E9E9E';
  
  const threshold = nutritionThresholds[nutrient];
  if (!threshold) return '#9E9E9E';
  
  // For nutrients where high is bad
  const highIsBad = ['energy_kcal', 'fat', 'saturated_fat', 'carbohydrates', 'sugars', 'salt', 'sodium'];
  
  if (highIsBad.includes(nutrient)) {
    if (value <= threshold.low) return '#4CAF50'; // Green - good
    if (value <= threshold.medium) return '#8BC34A'; // Light green - moderate
    if (value <= threshold.high) return '#FFB300'; // Amber - caution
    return '#FF5722'; // Red - high concern
  }
  
  // For nutrients where high is good (like fiber, proteins)
  if (nutrient === 'fiber' || nutrient === 'proteins') {
    if (value >= threshold.high) return '#4CAF50'; // Green - good
    if (value >= threshold.medium) return '#8BC34A'; // Light green - moderate
    if (value >= threshold.low) return '#FFB300'; // Amber - caution
    return '#FF5722'; // Red - low
  }
  
  return '#9E9E9E'; // Default gray
};

// Chart configuration
export const chartConfig = {
  energy: {
    label: 'Energy',
    key: 'energy_kcal_100g',
    color: '#FF9800',
    maxValue: 500,
  },
  fat: {
    label: 'Fat',
    key: 'fat_100g',
    color: '#FF5722',
    maxValue: 30,
  },
  saturated_fat: {
    label: 'Sat. Fat',
    key: 'saturated_fat_100g',
    color: '#E64A19',
    maxValue: 15,
  },
  carbohydrates: {
    label: 'Carbs',
    key: 'carbohydrates_100g',
    color: '#FFC107',
    maxValue: 60,
  },
  sugars: {
    label: 'Sugars',
    key: 'sugars_100g',
    color: '#F44336',
    maxValue: 25,
  },
  fiber: {
    label: 'Fibre',
    key: 'fiber_100g',
    color: '#4CAF50',
    maxValue: 10,
  },
  proteins: {
    label: 'Protein',
    key: 'proteins_100g',
    color: '#2196F3',
    maxValue: 30,
  },
  salt: {
    label: 'Salt',
    key: 'salt_100g',
    color: '#9C27B0',
    maxValue: 3,
  },
};

// Common additives to highlight (harmful)
export const harmfulAdditives = [
  'e102', 'e104', 'e110', 'e120', 'e122', 'e124', 'e129', 'e131', 'e132', 'e133', // Colors
  'e150c', 'e150d', 'e151', 'e154', 'e155', // Colors
  'e200', 'e201', 'e202', 'e203', // Preservatives
  'e210', 'e211', 'e212', 'e213', 'e214', 'e215', 'e216', 'e217', 'e218', 'e219', // Preservatives
  'e220', 'e221', 'e222', 'e223', 'e224', 'e225', 'e226', 'e227', 'e228', // Preservatives
  'e320', 'e321', // Antioxidants
  'e330', 'e331', 'e332', 'e333', // Acidity regulators
  'e407', 'e412', 'e415', 'e422', // Thickeners
  'e450', 'e451', 'e452', 'e453', 'e454', 'e455', 'e456', 'e457', 'e458', 'e459', // Emulsifiers
  'e500', 'e501', 'e502', 'e503', 'e504', 'e505', 'e507', 'e508', 'e509', // Acidity regulators
  'e620', 'e621', 'e622', 'e623', 'e624', 'e625', 'e626', 'e627', 'e628', 'e629', // Flavor enhancers
  'e951', 'e950', 'e962', // Sweeteners
];

export const moderateAdditives = [
  'e301', 'e304', 'e306', 'e307', 'e309', 'e310', 'e311', 'e312', 'e315', 'e316', // Antioxidants
  'e322', 'e325', 'e326', 'e327', 'e328', 'e329', // Emulsifiers
  'e341', 'e343', 'e345', 'e349', // Phosphates
  'e400', 'e401', 'e402', 'e403', 'e404', 'e405', 'e406', 'e408', 'e410', 'e413', 'e414', 'e416', 'e417', 'e418', 'e419', // Thickeners
  'e440', 'e441', 'e442', 'e444', 'e445', 'e446', 'e447', 'e448', 'e449', // Emulsifiers
];

export const getAdditiveLevel = (additiveCode: string): 'harmful' | 'moderate' | 'safe' | 'unknown' => {
  const code = additiveCode.toLowerCase();
  if (harmfulAdditives.includes(code)) return 'harmful';
  if (moderateAdditives.includes(code)) return 'moderate';
  return 'unknown';
};