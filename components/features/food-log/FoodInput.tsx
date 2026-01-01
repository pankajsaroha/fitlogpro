'use client';

import { useState } from 'react';
import { Camera, Send, Loader2, ImagePlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import FoodResultCard from './FoodResultCard';
import { AnalyzedFoodItem } from '@/lib/core/types';
import { toast } from 'sonner';

export default function FoodInput() {
    const [inputText, setInputText] = useState('');
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AnalyzedFoodItem | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImageBase64(reader.result as string);
                toast.info("Image added");
            };
            reader.readAsDataURL(file);
        }
    };

    const clearImage = () => {
        setImageBase64(null);
        toast.info("Image removed");
    }

    const handleAnalyze = async () => {
        if (!inputText.trim() && !imageBase64) return;

        setIsLoading(true);
        setError(null);
        try {
            const res = await fetch('/api/analyze-food', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: inputText, image: imageBase64 }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Something went wrong');

            if (data.data && data.data.length > 0) {
                setResult(data.data[0]);
                toast.success("Analysis complete");
            } else {
                setError('No food identified.');
                toast.error("No food identified.");
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to analyze';
            setError(msg);
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLog = async (finalItem: AnalyzedFoodItem) => {
        try {
            // FORCE DEMO ID: To ensure consistency with the server-side dashboard which fetches 'test-user-id'
            // ignoring any previously stored random UUIDs.
            const userId = 'test-user-id';
            localStorage.setItem('fitlog_user_id', userId);

            const res = await fetch('/api/food/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userId,
                    foodName: finalItem.name,
                    originalText: inputText,
                    quantity: finalItem.quantity,
                    unit: finalItem.unit,
                    calories: finalItem.macros.calories,
                    protein: finalItem.macros.protein,
                    carbs: finalItem.macros.carbs,
                    fat: finalItem.macros.fat,
                    ingredients: finalItem.ingredients.map(ing => ({
                        ingredientName: ing.name,
                        excluded: !ing.enabled,
                        caloriesDelta: 0,
                    }))
                }),
            });

            if (res.ok) {
                setResult(null);
                setInputText('');
                setImageBase64(null);
                toast.success('Food logged successfully!');
                // Force refresh to show new log
                window.location.reload();
            } else {
                toast.error('Failed to log food');
            }
        } catch (e) {
            toast.error('Error logging food');
        }
    };

    if (result) {
        return (
            <FoodResultCard
                item={result}
                onLog={handleLog}
                onCancel={() => setResult(null)}
            />
        );
    }

    return (
        <div className="space-y-4">
            <div className="relative">
                <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="e.g., 2 slices of pepperoni pizza..."
                    className="w-full min-h-[120px] p-4 pr-12 rounded-xl border bg-background focus:ring-2 ring-primary outline-none resize-none transition-shadow"
                    disabled={isLoading}
                />

                <div className="absolute right-3 bottom-3 flex items-center gap-2">
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="image-upload"
                        onChange={handleFileChange}
                    />
                    <label
                        htmlFor="image-upload"
                        className={cn(
                            "p-2 rounded-full cursor-pointer transition-colors",
                            imageBase64 ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"
                        )}
                        title="Upload Photo"
                    >
                        <ImagePlus className="w-5 h-5" />
                    </label>

                    {imageBase64 && (
                        <button onClick={clearImage} className="text-xs text-red-500 hover:underline">
                            Remove
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 rounded-lg">
                    {error}
                </div>
            )}

            <button
                onClick={handleAnalyze}
                disabled={isLoading || (!inputText && !imageBase64)}
                className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none flex items-center justify-center gap-2"
            >
                {isLoading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                    </>
                ) : (
                    <>
                        <Send className="w-5 h-5" />
                        Analyze Food
                    </>
                )}
            </button>
        </div>
    );
}
