'use client';

import { useState, useEffect } from 'react';
import { AnalyzedFoodItem, Ingredient } from '@/lib/core/types';
import { cn } from '@/lib/utils';
import { Check, Edit2, ChevronDown, ChevronUp, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    item: AnalyzedFoodItem;
    onLog: (finalItem: AnalyzedFoodItem) => void;
    onCancel: () => void;
}

export default function FoodResultCard({ item: initialItem, onLog, onCancel }: Props) {
    const [item, setItem] = useState(initialItem);
    const [isIngredientsOpen, setIsIngredientsOpen] = useState(true);

    const safeInitialQuantity = initialItem.quantity === 0 ? 1 : initialItem.quantity;
    const quantityRatio = item.quantity / safeInitialQuantity;

    // Recalculate macros when quantity or ingredients change
    useEffect(() => {

        // 2. Sum up enabled ingredients
        // Note: If initialItem didn't have detailed ingredients summing up to total, this logic 
        // depends on whether the LLM gave us a breakdown that matches the total.
        // Fallback: If no ingredients, just scale the total.

        if (item.ingredients.length === 0) {
            setItem(prev => ({
                ...prev,
                macros: {
                    calories: Math.round(initialItem.macros.calories * quantityRatio),
                    protein: Math.round(initialItem.macros.protein * quantityRatio),
                    carbs: Math.round(initialItem.macros.carbs * quantityRatio),
                    fat: Math.round(initialItem.macros.fat * quantityRatio),
                }
            }));
            return;
        }

        // Logic: Active Ingredients * Ratio
        const newMacros = item.ingredients.reduce((acc, ing) => {
            if (!ing.enabled) return acc;
            return {
                calories: acc.calories + ing.macros.calories * quantityRatio,
                protein: acc.protein + ing.macros.protein * quantityRatio,
                carbs: acc.carbs + ing.macros.carbs * quantityRatio,
                fat: acc.fat + ing.macros.fat * quantityRatio,
            };
        }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

        // Rounding
        setItem(prev => ({
            ...prev,
            macros: {
                calories: Math.round(newMacros.calories),
                protein: Math.round(newMacros.protein),
                carbs: Math.round(newMacros.carbs),
                fat: Math.round(newMacros.fat),
            }
        }));

    }, [item.quantity, item.ingredients, initialItem]);

    const toggleIngredient = (index: number) => {
        const newIngredients = [...item.ingredients];
        newIngredients[index].enabled = !newIngredients[index].enabled;
        setItem(prev => ({ ...prev, ingredients: newIngredients }));
    };

    const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        if (!isNaN(val) && val >= 0) {
            setItem(prev => ({ ...prev, quantity: val }));
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-2xl font-bold text-primary">{item.name}</h3>
                    <p className="text-muted-foreground text-sm">Confidence: {Math.round(item.confidence * 100)}%</p>
                </div>
                <div className="text-right">
                    <div className="text-3xl font-black">{item.macros.calories}</div>
                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">kcal</div>
                </div>
            </div>

            {/* Macros Grid */}
            <div className="grid grid-cols-3 gap-2">
                <MacroCard label="Protein" value={item.macros.protein} color="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" />
                <MacroCard label="Carbs" value={item.macros.carbs} color="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" />
                <MacroCard label="Fat" value={item.macros.fat} color="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300" />
            </div>

            {/* Quantity Editor */}
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex-1">
                    <label className="text-xs font-semibold uppercase text-muted-foreground">Quantity ({item.unit})</label>
                    <div className="flex items-center gap-2 mt-1">
                        <input
                            type="number"
                            value={item.quantity}
                            onChange={handleQuantityChange}
                            className="w-24 bg-background border rounded px-2 py-1 text-lg font-bold focus:ring-2 ring-primary outline-none"
                        />
                        <span className="text-sm font-medium">{item.unit}</span>
                    </div>
                </div>
                <Edit2 className="w-5 h-5 text-muted-foreground opacity-50" />
            </div>

            {/* Ingredients Toggle */}
            {item.ingredients.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                    <button
                        onClick={() => setIsIngredientsOpen(!isIngredientsOpen)}
                        className="w-full flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                        <span className="font-semibold text-sm">Ingredients Breakdown</span>
                        {isIngredientsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <AnimatePresence>
                        {isIngredientsOpen && (
                            <motion.div
                                initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="p-4 space-y-2 bg-background">
                                    {item.ingredients.map((ing, idx) => (
                                        <div key={idx}
                                            onClick={() => toggleIngredient(idx)}
                                            className={cn(
                                                "flex items-center justify-between p-3 rounded-md cursor-pointer border transition-all select-none",
                                                ing.enabled ? "border-primary/20 bg-primary/5" : "border-transparent opacity-50 grayscale"
                                            )}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={cn("w-5 h-5 rounded-full border flex items-center justify-center transition-colors", ing.enabled ? "bg-primary border-primary" : "border-muted-foreground")}>
                                                    {ing.enabled && <Check className="w-3 h-3 text-white" />}
                                                </div>
                                                <span className="font-medium">{ing.name}</span>
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {Math.round(ing.macros.calories * quantityRatio)} kcal
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
                <button onClick={onCancel} className="flex-1 py-3 rounded-lg border font-semibold hover:bg-muted transition-colors">
                    Cancel
                </button>
                <button onClick={() => onLog(item)} className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                    <Save className="w-4 h-4" />
                    Log Food
                </button>
            </div>
        </div>
    );
}

function MacroCard({ label, value, color }: { label: string, value: number, color: string }) {
    return (
        <div className={cn("p-3 rounded-lg flex flex-col items-center justify-center", color)}>
            <div className="text-xl font-bold">{Math.round(value)}g</div>
            <div className="text-[10px] font-bold uppercase opacity-70">{label}</div>
        </div>
    )
}
