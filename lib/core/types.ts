export interface Macros {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
}

export interface Ingredient {
    name: string;
    macros: Macros; // contribution to the total
    enabled: boolean;
}

// Normalized output from LLM, before it becomes a log
export interface AnalyzedFoodItem {
    name: string;
    quantity: number;
    unit: string;
    weightGrams: number; // Total estimated weight
    macros: Macros; // Total macros for this item
    ingredients: Ingredient[];
    confidence: number; // 0-1
}

export type Theme = 'light' | 'dark' | 'system';

export interface UserPreferences {
    theme: Theme;
    font: string;
}
