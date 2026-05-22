import { parseAIResponse, validateAIAnalysis, generateGroqPrompt } from '../src/utils/aiResponseParser';

describe('AI Response Parser', () => {
  describe('parseAIResponse', () => {
    it('should parse valid JSON response', () => {
      const response = JSON.stringify({
        overall_rating: 7,
        verdict: 'Healthy daily choice',
        benefits: ['High in fiber', 'Low in sugar'],
        harms: ['Contains preservatives'],
        parameter_context: {
          sugar: 'Low sugar content is good for health',
          fiber: 'High fiber content aids digestion',
        },
      });

      const result = parseAIResponse(response);

      expect(result).not.toBeNull();
      expect(result?.overall_rating).toBe(7);
      expect(result?.verdict).toBe('Healthy daily choice');
      expect(result?.benefits).toEqual(['High in fiber', 'Low in sugar']);
      expect(result?.harms).toEqual(['Contains preservatives']);
    });

    it('should handle JSON with markdown code fences', () => {
      const response = `\`\`\`json
${JSON.stringify({
        overall_rating: 8,
        verdict: 'Excellent choice',
        benefits: ['Rich in protein'],
        harms: [],
        parameter_context: {},
      })}
\`\`\``;

      const result = parseAIResponse(response);

      expect(result).not.toBeNull();
      expect(result?.overall_rating).toBe(8);
      expect(result?.verdict).toBe('Excellent choice');
    });

    it('should handle JSON with simple code fences', () => {
      const response = `\`\`\`
${JSON.stringify({
        overall_rating: 5,
        verdict: 'Moderate choice',
        benefits: [],
        harms: [],
        parameter_context: {},
      })}
\`\`\``;

      const result = parseAIResponse(response);

      expect(result).not.toBeNull();
      expect(result?.overall_rating).toBe(5);
    });

    it('should sanitize rating to 1-10 range', () => {
      const response = JSON.stringify({
        overall_rating: 15, // Invalid - over 10
        verdict: 'Test',
        benefits: [],
        harms: [],
        parameter_context: {},
      });

      const result = parseAIResponse(response);

      expect(result?.overall_rating).toBe(10);
    });

    it('should sanitize rating to minimum 1', () => {
      const response = JSON.stringify({
        overall_rating: -5, // Invalid - below 1
        verdict: 'Test',
        benefits: [],
        harms: [],
        parameter_context: {},
      });

      const result = parseAIResponse(response);

      expect(result?.overall_rating).toBe(1);
    });

    it('should return default rating for non-number values', () => {
      const response = JSON.stringify({
        overall_rating: 'not a number',
        verdict: 'Test',
        benefits: [],
        harms: [],
        parameter_context: {},
      });

      const result = parseAIResponse(response);

      expect(result?.overall_rating).toBe(5); // Default
    });

    it('should filter out invalid items in arrays', () => {
      const response = JSON.stringify({
        overall_rating: 6,
        verdict: 'Test',
        benefits: ['Valid benefit', 123, null, 'Another valid'],
        harms: [],
        parameter_context: {},
      });

      const result = parseAIResponse(response);

      expect(result?.benefits).toEqual(['Valid benefit', 'Another valid']);
    });

    it('should limit arrays to 20 items', () => {
      const manyBenefits = Array(25).fill('Benefit');
      const response = JSON.stringify({
        overall_rating: 7,
        verdict: 'Test',
        benefits: manyBenefits,
        harms: [],
        parameter_context: {},
      });

      const result = parseAIResponse(response);

      expect(result?.benefits?.length).toBe(20);
    });

    it('should sanitize strings with control characters', () => {
      const response = JSON.stringify({
        overall_rating: 5,
        verdict: 'Test\x00with\x1Fcontrol chars',
        benefits: [],
        harms: [],
        parameter_context: {},
      });

      const result = parseAIResponse(response);

      expect(result?.verdict).toBe('Testwithcontrol chars');
    });

    it('should handle invalid JSON gracefully', () => {
      const response = 'not valid json';

      const result = parseAIResponse(response);

      expect(result).toBeNull();
    });

    it('should handle empty parameter_context', () => {
      const response = JSON.stringify({
        overall_rating: 6,
        verdict: 'Test',
        benefits: [],
        harms: [],
        parameter_context: null,
      });

      const result = parseAIResponse(response);

      expect(result?.parameter_context).toEqual({});
    });

    it('should only include valid parameter keys', () => {
      const response = JSON.stringify({
        overall_rating: 7,
        verdict: 'Test',
        benefits: [],
        harms: [],
        parameter_context: {
          sugar: 'Good',
          unknown_param: 'Should be ignored',
          fiber: 'Excellent',
        },
      });

      const result = parseAIResponse(response);

      expect(result?.parameter_context).toHaveProperty('sugar');
      expect(result?.parameter_context).toHaveProperty('fiber');
      expect(result?.parameter_context).not.toHaveProperty('unknown_param');
    });
  });

  describe('validateAIAnalysis', () => {
    it('should return true for valid analysis', () => {
      const analysis = {
        overall_rating: 7,
        verdict: 'Healthy choice',
        benefits: ['Good fiber'],
        harms: [],
        parameter_context: {},
      };

      expect(validateAIAnalysis(analysis)).toBe(true);
    });

    it('should return false for null analysis', () => {
      expect(validateAIAnalysis(null)).toBe(false);
    });

    it('should return false for rating out of range', () => {
      const analysis = {
        overall_rating: 11,
        verdict: 'Test',
        benefits: [],
        harms: [],
        parameter_context: {},
      };

      expect(validateAIAnalysis(analysis)).toBe(false);
    });

    it('should return false for missing verdict', () => {
      const analysis = {
        overall_rating: 5,
        verdict: '',
        benefits: [],
        harms: [],
        parameter_context: {},
      };

      expect(validateAIAnalysis(analysis)).toBe(false);
    });

    it('should return false for non-array benefits', () => {
      const analysis = {
        overall_rating: 5,
        verdict: 'Test',
        benefits: 'not an array' as unknown as string[],
        harms: [],
        parameter_context: {},
      };

      expect(validateAIAnalysis(analysis)).toBe(false);
    });

    it('should return false for non-object parameter_context', () => {
      const analysis = {
        overall_rating: 5,
        verdict: 'Test',
        benefits: [],
        harms: [],
        parameter_context: 'not an object' as unknown as Record<string, string>,
      };

      expect(validateAIAnalysis(analysis)).toBe(false);
    });
  });

  describe('generateGroqPrompt', () => {
    it('should generate a valid prompt with all parameters', () => {
      const nutriments = {
        energy_kcal: 250,
        fat: 10,
        fiber: 3,
        sugars: 5,
      };

      const prompt = generateGroqPrompt('Test Product', 'Test Brand', 'Water, Sugar', nutriments);

      expect(prompt).toContain('Test Product');
      expect(prompt).toContain('Test Brand');
      expect(prompt).toContain('Water, Sugar');
      expect(prompt).toContain('energy_kcal: 250');
      expect(prompt).toContain('fat: 10');
    });

    it('should handle missing ingredients', () => {
      const prompt = generateGroqPrompt('Test Product', 'Test Brand', '', {});

      expect(prompt).toContain('Not available');
    });

    it('should include system prompt with JSON schema', () => {
      const prompt = generateGroqPrompt('Test', 'Brand', 'Ingredients', {});

      expect(prompt).toContain('overall_rating');
      expect(prompt).toContain('verdict');
      expect(prompt).toContain('benefits');
      expect(prompt).toContain('harms');
      expect(prompt).toContain('parameter_context');
    });

    it('should only include defined nutriments', () => {
      const nutriments = {
        energy_kcal: 100,
        fat: undefined,
      };

      const prompt = generateGroqPrompt('Test', 'Brand', 'Test', nutriments);

      expect(prompt).toContain('energy_kcal: 100');
      expect(prompt).not.toContain('fat:');
    });
  });
});