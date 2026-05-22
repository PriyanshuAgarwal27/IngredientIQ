import axios from 'axios';
import { AIModel, AIAnalysis } from '../types';
import { parseAIResponse, generateGroqPrompt, validateAIAnalysis } from '../utils/aiResponseParser';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Default models available on Groq
export const GROQ_MODELS: { id: AIModel; name: string; description: string }[] = [
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B',
    description: 'Fast and efficient, great for most uses',
  },
  {
    id: 'mixtral-8x7b-32768',
    name: 'Mixtral 8x7B',
    description: 'More powerful, better for complex analysis',
  },
];

export interface GroqError {
  message: string;
  code?: string;
  type?: string;
}

/**
 * Analyzes product data using Groq's AI
 * @param apiKey - Groq API key (user-provided)
 * @param model - AI model to use
 * @param productName - Product name
 * @param brand - Product brand
 * @param ingredients - Ingredients list
 * @param nutriments - Nutritional values
 * @param backendProxyUrl - Optional backend proxy URL
 * @returns AIAnalysis result
 */
export const analyzeProductWithAI = async (
  apiKey: string,
  model: AIModel,
  productName: string,
  brand: string,
  ingredients: string,
  nutriments: Record<string, number | undefined>,
  backendProxyUrl?: string
): Promise<AIAnalysis> => {
  if (!apiKey) {
    throw new Error('Groq API key is required');
  }

  const prompt = generateGroqPrompt(productName, brand, ingredients, nutriments);
  const endpoint = backendProxyUrl || GROQ_API_URL;
  const isDirectCall = !backendProxyUrl;

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Only add auth header for direct Groq calls
    if (isDirectCall) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    } else if (backendProxyUrl) {
      // For proxy calls, send the API key in a header
      headers['X-Groq-API-Key'] = apiKey;
    }

    const response = await axios.post(
      endpoint,
      {
        model,
        messages: [
          {
            role: 'system',
            content: 'You are a nutrition expert. Analyze the following product details and return ONLY a valid JSON object.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3, // Lower temperature for more consistent JSON
        max_tokens: 2048,
        response_format: { type: 'json_object' }, // Request JSON object (works with supported models)
      },
      {
        headers,
        timeout: 30000,
      }
    );

    // Extract the response content
    const content = response.data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('No response content from AI');
    }

    // Parse the response
    const analysis = parseAIResponse(content);

    if (!validateAIAnalysis(analysis)) {
      throw new Error('Invalid AI response format');
    }

    return analysis!;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data;
      
      if (status === 401) {
        throw new Error('Invalid API key. Please check your Groq API key.');
      }
      if (status === 429) {
        throw new Error('Rate limit exceeded. Please try again in a few moments.');
      }
      if (status === 400) {
        const message = data?.error?.message || data?.message || 'Invalid request';
        throw new Error(`AI request failed: ${message}`);
      }
      if (status === 500) {
        throw new Error('AI service error. Please try again.');
      }
      
      throw new Error(`AI analysis failed: ${error.message}`);
    }
    
    throw error;
  }
};

/**
 * Validates that the API key format is correct
 */
export const validateApiKey = (apiKey: string): boolean => {
  if (!apiKey || typeof apiKey !== 'string') return false;
  // Groq API keys are typically gsk_ followed by a long string
  const validPrefixes = ['gsk_'];
  return validPrefixes.some(prefix => apiKey.startsWith(prefix)) || apiKey.length > 20;
};

/**
 * Gets the error message from a Groq API error
 */
export const getGroqErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data?.error?.message) {
      return data.error.message;
    }
    if (data?.message) {
      return data.message;
    }
    return error.message;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unknown error occurred';
};