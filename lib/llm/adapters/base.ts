import { AnalyzedFoodItem } from '@/lib/core/types';

export interface LLMProvider {
    name: string; // Identifier for the provider

    /**
     * Generates a structural food analysis from text and/or image.
     * Throws an error if the provider fails (network, rate limit, etc).
     */
    generate(prompt: string, imageBase64?: string): Promise<AnalyzedFoodItem[]>;
}
