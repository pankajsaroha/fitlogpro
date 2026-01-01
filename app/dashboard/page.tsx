import { Suspense } from 'react';
import FoodInput from '@/components/features/food-log/FoodInput';
import { FoodLogRepository } from '@/lib/db/repositories/food-log-repo';
import { UserRepository } from '@/lib/db/repositories/user-repo';
import { format } from 'date-fns';
import { Clock, Utensils, Settings } from 'lucide-react';
import DateNavigator from '@/components/features/dashboard/DateNavigator';
import DailySummary from '@/components/features/dashboard/DailySummary';
import { SettingsDrawer } from '@/components/features/settings/SettingsDrawer';

// Use repositories directly in Server Component
const foodLogRepo = new FoodLogRepository();
const userRepo = new UserRepository();

// Types for search params
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function DashboardPage(props: {
    searchParams: SearchParams;
}) {
    const searchParams = await props.searchParams;
    const dateParam = typeof searchParams.date === 'string' ? searchParams.date : undefined;

    const DEMO_USER_ID = 'test-user-id';

    // Ensure user exists (Self-healing on read as well? No, just read)
    // Fetch Preferences
    const prefs = await userRepo.getPreferences(DEMO_USER_ID);

    // Defaults if no prefs (e.g. user just created dynamically or first load)
    const targets = {
        calories: prefs?.dailyCalorieTarget ?? 2000,
        protein: prefs?.dailyProteinTarget ?? 150,
        carbs: prefs?.dailyCarbsTarget ?? 200,
        fat: prefs?.dailyFatTarget ?? 60,
    };

    // 2. Fetch Logs for Date
    const queryDate = dateParam || format(new Date(), 'yyyy-MM-dd');
    const logs = await foodLogRepo.getLogs(DEMO_USER_ID, queryDate);

    // 3. Calculate Daily Totals
    const dailyConsumed = logs.reduce((acc, log) => ({
        calories: acc.calories + log.calories,
        protein: acc.protein + log.protein,
        carbs: acc.carbs + log.carbs,
        fat: acc.fat + log.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    return (
        <div className="max-w-md mx-auto min-h-screen pb-24">
            {/* Header */}
            <header className="flex items-center justify-between py-6 px-1">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                        F
                    </div>
                    <h1 className="text-xl font-bold tracking-tight">FitLogPro</h1>
                </div>

                <SettingsDrawer currentTargets={targets} disableTrigger={false}>
                    <button suppressHydrationWarning className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
                        <span className="sr-only">Settings</span>
                        <Settings className="w-5 h-5" />
                    </button>
                </SettingsDrawer>
            </header>

            {/* Date Navigation */}
            <DateNavigator />

            {/* Daily Summary */}
            <DailySummary consumed={dailyConsumed} targets={targets} />

            {/* Food Input Area */}
            <section className="bg-card rounded-3xl p-6 shadow-sm border space-y-4 mb-8">
                <h2 className="text-lg font-bold flex items-center gap-2">
                    <Utensils className="w-5 h-5 text-primary" />
                    Log Meal
                </h2>
                <FoodInput />
            </section>

            {/* Log History List */}
            <section className="space-y-4">
                <h3 className="text-lg font-bold px-1">Today's Meals</h3>

                <Suspense fallback={<div className="text-sm text-muted-foreground p-4">Loading logs...</div>}>
                    <div className="space-y-3">
                        {logs.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground bg-muted/30 rounded-3xl border border-dashed">
                                <p>No meals logged yet today.</p>
                                <p className="text-xs opacity-70 mt-1">Track your first meal above!</p>
                            </div>
                        ) : (
                            logs.map((log) => (
                                <div key={log.id} className="bg-card p-4 rounded-2xl shadow-sm border flex justify-between items-center group">
                                    <div>
                                        <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{log.foodName}</p>
                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {format(log.createdAt!, 'h:mm a')}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-primary">{Math.round(log.calories)} kcal</p>
                                        <p className="text-xs text-muted-foreground">
                                            {Math.round(log.protein)}p · {Math.round(log.carbs)}c · {Math.round(log.fat)}f
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Suspense>
            </section>
        </div>
    );
}
