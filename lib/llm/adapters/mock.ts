import { LLMProvider } from './base';
import { AnalyzedFoodItem } from '@/lib/core/types';

interface MockOptions {
    failureRate?: number; // 0 to 1
    latency?: number; // ms
}

export class MockProvider implements LLMProvider {
    name = 'MockProvider';
    private options: MockOptions;

    constructor(options: MockOptions = {}) {
        this.options = { failureRate: 0, latency: 1000, ...options };
    }

    async generate(prompt: string, imageBase64?: string): Promise<AnalyzedFoodItem[]> {
        // Simulate latency
        await new Promise(resolve => setTimeout(resolve, this.options.latency));

        // Simulate random failure
        if (Math.random() < (this.options.failureRate || 0)) {
            throw new Error(`MockProvider Failed: Service Unavailable (Simulated)`);
        }

        // Default mock response: Paneer Butter Masala
        return [
            {
                name: 'Paneer Butter Masala',
                quantity: 1,
                unit: 'bowl', // changed 'serving' to 'bowl' for better UX context, serving is abstract
                weightGrams: 400, // Total estimated weight
                confidence: 0.95,
                macros: {
                    calories: 600, // Total for 400g
                    protein: 18,
                    carbs: 25,
                    fat: 45,
                },
                ingredients: [
                    { name: 'Paneer', enabled: true, macros: { calories: 265, protein: 18, carbs: 3, fat: 20 } },
                    { name: 'Butter/Gravy', enabled: true, macros: { calories: 335, protein: 0, carbs: 22, fat: 25 } },
                ],
            },
        ];
    }
}
