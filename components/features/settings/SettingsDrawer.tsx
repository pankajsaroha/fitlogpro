'use client';

import { Drawer } from 'vaul';
import { useState } from 'react';
import { Minus, Plus, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface SettingsDrawerProps {
    children: React.ReactNode;
    currentTargets: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
    };
    disableTrigger?: boolean;
}

export function SettingsDrawer({ children, currentTargets, disableTrigger }: SettingsDrawerProps) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const [targets, setTargets] = useState(currentTargets);

    const handleUpdate = (key: keyof typeof targets, value: number) => {
        setTargets(prev => ({
            ...prev,
            [key]: Math.max(0, value)
        }));
    };

    const handleSave = async () => {
        setIsLoading(true);
        try {
            // Get ID from local storage (Client Source of Truth)
            const userId = localStorage.getItem('fitlog_user_id') || 'test-user-id';

            const res = await fetch('/api/user/preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    dailyCalorieTarget: targets.calories,
                    dailyProteinTarget: targets.protein,
                    dailyCarbsTarget: targets.carbs,
                    dailyFatTarget: targets.fat,
                }),
            });

            if (!res.ok) throw new Error('Failed to save');

            toast.success('Targets updated successfully');
            setOpen(false);
            router.refresh(); // Refresh server components to update Summary
        } catch (e) {
            toast.error('Failed to save settings');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Drawer.Root open={open} onOpenChange={setOpen}>
            <Drawer.Trigger asChild disabled={disableTrigger}>
                {children}
            </Drawer.Trigger>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
                <Drawer.Content className="bg-background flex flex-col rounded-t-[10px] h-[90vh] mt-24 fixed bottom-0 left-0 right-0 z-50 focus:outline-none">
                    {/* Handle */}
                    <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted my-4" />

                    <div className="p-6 flex-1 overflow-y-auto space-y-8">
                        <div className="flex items-center justify-between">
                            <Drawer.Title className="text-2xl font-bold">Daily Targets</Drawer.Title>
                            <Drawer.Close className="p-2 bg-muted rounded-full">
                                <X className="w-4 h-4" />
                            </Drawer.Close>
                        </div>

                        {/* Calories */}
                        <div className="space-y-4">
                            <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Calorie Goal</label>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => handleUpdate('calories', targets.calories - 50)}
                                    className="w-12 h-12 rounded-full border flex items-center justify-center hover:bg-muted active:scale-95 transition-all"
                                >
                                    <Minus className="w-5 h-5" />
                                </button>
                                <div className="flex-1 text-center">
                                    <div className="text-4xl font-extrabold text-primary">{targets.calories}</div>
                                    <div className="text-xs text-muted-foreground">kcal / day</div>
                                </div>
                                <button
                                    onClick={() => handleUpdate('calories', targets.calories + 50)}
                                    className="w-12 h-12 rounded-full border flex items-center justify-center hover:bg-muted active:scale-95 transition-all"
                                >
                                    <Plus className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <hr className="border-border" />

                        {/* Macros */}
                        <div className="space-y-6">
                            <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Macro Goals</label>

                            {/* Protein */}
                            <MacroInput
                                label="Protein"
                                value={targets.protein}
                                onChange={(v) => handleUpdate('protein', v)}
                                color="text-emerald-500"
                            />
                            {/* Carbs */}
                            <MacroInput
                                label="Carbs"
                                value={targets.carbs}
                                onChange={(v) => handleUpdate('carbs', v)}
                                color="text-amber-500"
                            />
                            {/* Fat */}
                            <MacroInput
                                label="Fat"
                                value={targets.fat}
                                onChange={(v) => handleUpdate('fat', v)}
                                color="text-rose-500"
                            />
                        </div>
                    </div>

                    <div className="p-6 border-t mt-auto">
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold text-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isLoading ? 'Saving...' : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
}

function MacroInput({ label, value, onChange, color }: { label: string, value: number, onChange: (v: number) => void, color: string }) {
    return (
        <div className="flex items-center justify-between bg-secondary/30 p-4 rounded-xl">
            <span className="font-medium">{label}</span>
            <div className="flex items-center gap-3">
                <button
                    onClick={() => onChange(value - 5)}
                    className="w-8 h-8 rounded-full bg-background shadow-sm flex items-center justify-center text-muted-foreground hover:text-foreground"
                >
                    <Minus className="w-3 h-3" />
                </button>
                <div className={cn("w-16 text-center font-bold text-xl", color)}>
                    {value}g
                </div>
                <button
                    onClick={() => onChange(value + 5)}
                    className="w-8 h-8 rounded-full bg-background shadow-sm flex items-center justify-center text-muted-foreground hover:text-foreground"
                >
                    <Plus className="w-3 h-3" />
                </button>
            </div>
        </div>
    )
}
