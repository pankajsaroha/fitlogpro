import { LLMProvider } from './adapters/base';
import { AnalyzedFoodItem } from '@/lib/core/types';
import { MockProvider } from './adapters/mock';

export class LLMOrchestrator {
    private providers: LLMProvider[];

    constructor(providers: LLMProvider[]) {
        this.providers = providers;
    }

    async generate(prompt: string, imageBase64?: string): Promise<AnalyzedFoodItem[]> {
        const errors: Error[] = [];

        for (const provider of this.providers) {
            try {
                console.log(`[Orchestrator] Trying provider: ${provider.name}`);
                const result = await provider.generate(prompt, imageBase64);
                console.log(`[Orchestrator] Success with: ${provider.name}`);
                return result;
            } catch (error) {
                console.warn(`[Orchestrator] Provider ${provider.name} failed:`, error);
                errors.push(error as Error);
                continue; // Try next provider
            }
        }

        throw new Error(`All LLM providers failed. Errors: ${errors.map(e => e.message).join(', ')}`);
    }
}

// Singleton instance with default strategy
// In production, we would inject real providers (e.g., OpenAI, Gemini) here
export const orchestrator = new LLMOrchestrator([
    // Strategy: Try the main Mock first, and if it fails (simulated), fallback to a reliable one? 
    // For implementation, we'll just have one good mock for now, but 
    // allow configuration to add a "Bad" mock to test fallback.
    new MockProvider({ failureRate: 0 }),
]);
