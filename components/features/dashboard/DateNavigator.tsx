'use client';

import { format, addDays, subDays, isToday, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { cn } from '@/lib/utils';

export default function DateNavigator() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dateParam = searchParams.get('date');

    // Default to today if no param
    const currentDate = dateParam ? parseISO(dateParam) : new Date();

    const navigateToDate = useCallback((date: Date) => {
        const dateString = format(date, 'yyyy-MM-dd');
        router.push(`/dashboard?date=${dateString}`);
    }, [router]);

    const handlePrev = () => navigateToDate(subDays(currentDate, 1));
    const handleNext = () => navigateToDate(addDays(currentDate, 1));

    const isCurrentToday = isToday(currentDate);

    return (
        <div className="flex items-center justify-between bg-card text-card-foreground p-2 rounded-2xl shadow-sm border mb-4">
            <button
                onClick={handlePrev}
                className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground"
            >
                <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center">
                <span className="font-bold text-lg">
                    {isCurrentToday ? 'Today' : format(currentDate, 'EEEE')}
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                    {format(currentDate, 'MMMM d, yyyy')}
                </span>
            </div>

            <button
                onClick={handleNext}
                className={cn(
                    "p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground",
                    isCurrentToday && "opacity-50 cursor-not-allowed" // Optional: disable future navigation? Requirement didn't say. Let's keep it enabled but maybe visually subtle if 'future' logic exists. For now just standard nav.
                )}
            // disabled={isCurrentToday} // Uncomment if we want to prevent future logging (uncommon for planning)
            >
                <ChevronRight className="w-5 h-5" />
            </button>
        </div>
    );
}
