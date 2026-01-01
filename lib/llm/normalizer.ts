import { AnalyzedFoodItem, Macros } from '@/lib/core/types';

// This function ensures that even if an LLM returns slightly malformed data,
// we coerce it into our strict AnalyzedFoodItem shape.
// In a real app, this would use Zod.
export function normalizeResponse(data: any): AnalyzedFoodItem[] {
    if (!Array.isArray(data)) {
        // If it's a single object, wrap it
        if (typeof data === 'object' && data !== null) {
            return [normalizeItem(data)];
        }
        return [];
    }
    return data.map(normalizeItem);
}

function normalizeItem(item: any): AnalyzedFoodItem {
    return {
        name: String(item.name || 'Unknown Food'),
        quantity: Number(item.quantity) || 1,
        unit: String(item.unit || 'serving'),
        weightGrams: Number(item.weightGrams) || 100, // Default to 100g if missing to avoid NaN math
        confidence: Number(item.confidence) || 0,
        macros: normalizeMacros(item.macros),
        ingredients: Array.isArray(item.ingredients)
            ? item.ingredients.map((ing: any) => ({
                name: String(ing.name),
                enabled: true, // Default to enabled
                macros: normalizeMacros(ing.macros),
            }))
            : [],
    };
}

function normalizeMacros(macros: any): Macros {
    return {
        calories: Number(macros?.calories) || 0,
        protein: Number(macros?.protein) || 0,
        carbs: Number(macros?.carbs) || 0,
        fat: Number(macros?.fat) || 0,
    };
}
