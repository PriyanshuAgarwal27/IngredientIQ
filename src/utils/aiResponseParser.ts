import { AIAnalysis, ParameterContext } from '../types';

/**
 * Parses the AI response from Groq API into a structured AIAnalysis object.
 * Handles markdown code fences and malformed JSON.
 */
export const parseAIResponse = (response: string): AIAnalysis | null => {
  try {
    // Remove markdown code fences if present
    let cleanResponse = response.trim();
    
    // Remove ```json or ``` at the start
    if (cleanResponse.startsWith('```json')) {
      cleanResponse = cleanResponse.substring(7);
    } else if (cleanResponse.startsWith('```')) {
      cleanResponse = cleanResponse.substring(3);
    }
    
    // Remove closing ``` at the end
    if (cleanResponse.endsWith('```')) {
      cleanResponse = cleanResponse.substring(0, cleanResponse.length - 3);
    }
    
    cleanResponse = cleanResponse.trim();
    
    // Try to parse the JSON
    const parsed = JSON.parse(cleanResponse);
    
    // Validate and sanitize the response
    const analysis: AIAnalysis = {
      overall_rating: sanitizeRating(parsed.overall_rating),
      verdict: sanitizeString(parsed.verdict),
      benefits: sanitizeArray(parsed.benefits),
      harms: sanitizeArray(parsed.harms),
      parameter_context: sanitizeParameterContext(parsed.parameter_context),
    };
    
    return analysis;
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    return null;
  }
};

/**
 * Sanitizes the rating to ensure it's between 1 and 10
 */
const sanitizeRating = (rating: unknown): number => {
  if (typeof rating !== 'number') return 5;
  return Math.max(1, Math.min(10, Math.round(rating)));
};

/**
 * Sanitizes a string to prevent XSS and remove control characters
 */
const sanitizeString = (str: unknown): string => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .replace(/"/g, '"') // Replace HTML entities
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .trim()
    .substring(0, 500); // Limit length
};

/**
 * Sanitizes an array of strings
 */
const sanitizeArray = (arr: unknown): string[] => {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item) => typeof item === 'string')
    .map((item) => sanitizeString(item))
    .filter((item) => item.length > 0)
    .slice(0, 20); // Limit to 20 items
};

/**
 * Sanitizes the parameter context object
 */
const sanitizeParameterContext = (context: unknown): ParameterContext => {
  if (typeof context !== 'object' || context === null) {
    return {};
  }
  
  const result: ParameterContext = {};
  const validKeys: (keyof ParameterContext)[] = [
    'sugar', 'saturated_fat', 'sodium', 'fiber', 'additives',
    'fat', 'carbohydrates', 'proteins', 'energy'
  ];
  
  for (const key of validKeys) {
    if (context.hasOwnProperty(key)) {
      const value = (context as Record<string, unknown>)[key];
      if (typeof value === 'string') {
        result[key] = sanitizeString(value);
      }
    }
  }
  
  return result;
};

/**
 * Generates a prompt for the Groq API based on product data
 */
export const generateGroqPrompt = (
  productName: string,
  brand: string,
  ingredients: string,
  nutriments: Record<string, number | undefined>
): string => {
  const systemPrompt = `You are a nutrition expert. Analyze the following product details and return ONLY a valid JSON object with the exact schema below. Do not include any additional text, explanations, or markdown formatting outside the JSON.

{
"overall_rating": <number 1-10 based on overall health assessment>,
"verdict": "<short one-sentence verdict like 'Healthy daily choice' or 'Eat in moderation' or 'Limit intake'>,
"benefits": ["<benefit1 in plain text>", "<benefit2 in plain text>", ...],
"harms": ["<harm1 in plain text>", "<harm2 in plain text>", ...],
"parameter_context": {
"sugar": "<explanation of sugar content and health impact>",
"saturated_fat": "<explanation of saturated fat content and health impact>",
"sodium": "<explanation of sodium content and health impact>",
"fiber": "<explanation of fiber content and health impact>",
"additives": "<explanation of any additives and health concerns>",
"fat": "<optional - explanation of fat content>",
"carbohydrates": "<optional - explanation of carbohydrate content>",
"proteins": "<optional - explanation of protein content>",
"energy": "<optional - explanation of energy content>"
}

Consider WHO guidelines and common nutrition knowledge when rating. Rate 1 as very unhealthy and 10 as very healthy.`;

  const nutritionInfo = Object.entries(nutriments)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ');

  const userPrompt = `Product:
Name: ${productName}
Brand: ${brand}
Ingredients: ${ingredients || 'Not available'}
Nutrition per 100g: ${nutritionInfo}`;

  return `${systemPrompt}\n\n${userPrompt}`;
};

/**
 * Validates that an AI analysis response is complete and usable
 */
export const validateAIAnalysis = (analysis: AIAnalysis | null): boolean => {
  if (!analysis) return false;
  
  if (typeof analysis.overall_rating !== 'number') return false;
  if (analysis.overall_rating < 1 || analysis.overall_rating > 10) return false;
  if (typeof analysis.verdict !== 'string') return false;
  if (!Array.isArray(analysis.benefits)) return false;
  if (!Array.isArray(analysis.harms)) return false;
  if (typeof analysis.parameter_context !== 'object') return false;
  
  return true;
};