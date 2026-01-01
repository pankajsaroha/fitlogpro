import { ArrowUp, Flame, Pizza, Beef, Droplet } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DailySummaryProps {
    consumed: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
    };
    targets: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
    };
}

export default function DailySummary({ consumed, targets }: DailySummaryProps) {
    const calorieProgress = Math.min((consumed.calories / targets.calories) * 100, 100);

    // Macro colors (Tailwind classes)
    const proteinColor = "bg-emerald-500";
    const carbsColor = "bg-amber-500";
    const fatColor = "bg-rose-500";

    return (
        <div className="bg-gradient-to-br from-card to-secondary/30 rounded-3xl p-6 shadow-sm border mb-6 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />

            <div className="relative z-10 flex flex-col gap-6">
                {/* Calories Header */}
                <div className="flex justify-between items-end">
                    <div>
                        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Calories</span>
                        <div className="flex items-baseline gap-1">
                            <h2 className="text-4xl font-extrabold text-foreground">{Math.round(consumed.calories)}</h2>
                            <span className="text-muted-foreground font-medium">/ {targets.calories}</span>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-lg">
                            {(targets.calories - consumed.calories) > 0 ? (
                                <>{Math.round(targets.calories - consumed.calories)} left</>
                            ) : (
                                <>Goal met!</>
                            )}
                        </div>
                    </div>
                </div>

                {/* Main Progress Bar */}
                <div className="h-4 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-1000 ease-out"
                        style={{ width: `${calorieProgress}%` }}
                    />
                </div>

                {/* Macros Grid */}
                <div className="grid grid-cols-3 gap-4">
                    <MacroItem
                        label="Protein"
                        value={consumed.protein}
                        target={targets.protein}
                        unit="g"
                        colorClass={proteinColor}
                        icon={<Beef className="w-4 h-4" />}
                    />
                    <MacroItem
                        label="Carbs"
                        value={consumed.carbs}
                        target={targets.carbs}
                        unit="g"
                        colorClass={carbsColor}
                        icon={<Pizza className="w-4 h-4" />}
                    />
                    <MacroItem
                        label="Fat"
                        value={consumed.fat}
                        target={targets.fat}
                        unit="g"
                        colorClass={fatColor}
                        icon={<Droplet className="w-4 h-4" />}
                    />
                </div>
            </div>
        </div>
    );
}

function MacroItem({ label, value, target, unit, colorClass, icon }: any) {
    const progress = Math.min((value / target) * 100, 100);

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {/* {icon} Icon optionally visible */}
                {label}
            </div>
            <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold">{Math.round(value)}</span>
                <span className="text-xs text-muted-foreground">/ {target}{unit}</span>
            </div>
            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div
                    className={cn("h-full transition-all duration-1000", colorClass)}
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    )
}
