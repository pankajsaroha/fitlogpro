'use client';

import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>

            <section className="space-y-4">
                <h2 className="text-xl font-semibold">Appearance</h2>

                <div className="p-6 rounded-xl border bg-card text-card-foreground shadow-sm">
                    <label className="text-sm font-medium mb-4 block">Theme</label>
                    <div className="grid grid-cols-3 gap-4">
                        <button
                            onClick={() => setTheme('light')}
                            className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 transition-all ${theme === 'light' ? 'border-primary bg-primary/5' : 'border-transparent bg-muted hover:bg-muted/70'}`}
                        >
                            <div className="w-8 h-8 rounded-full bg-white border shadow-sm" />
                            <span className="text-sm font-medium">Light</span>
                        </button>
                        <button
                            onClick={() => setTheme('dark')}
                            className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 transition-all ${theme === 'dark' ? 'border-primary bg-primary/5' : 'border-transparent bg-muted hover:bg-muted/70'}`}
                        >
                            <div className="w-8 h-8 rounded-full bg-slate-900 border shadow-sm" />
                            <span className="text-sm font-medium">Dark</span>
                        </button>
                        <button
                            onClick={() => setTheme('system')}
                            className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 transition-all ${theme === 'system' ? 'border-primary bg-primary/5' : 'border-transparent bg-muted hover:bg-muted/70'}`}
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-white to-slate-900 border shadow-sm" />
                            <span className="text-sm font-medium">System</span>
                        </button>
                    </div>
                </div>

                <div className="p-6 rounded-xl border bg-card text-card-foreground shadow-sm opacity-50 cursor-not-allowed">
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium">Font Preference</label>
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Coming Soon</span>
                    </div>
                    <select disabled className="w-full p-2 rounded border bg-background">
                        <option>Inter (Default)</option>
                        <option>Roboto</option>
                        <option>Serif</option>
                    </select>
                </div>
            </section>

            <section className="space-y-4">
                <h2 className="text-xl font-semibold text-destructive">Danger Zone</h2>
                <div className="p-6 rounded-xl border border-destructive/20 bg-destructive/5">
                    <button className="text-destructive font-semibold hover:underline">
                        Reset All Data
                    </button>
                </div>
            </section>
        </div>
    );
}
