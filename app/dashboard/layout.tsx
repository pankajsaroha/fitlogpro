import Link from 'next/link';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
            <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
                <div className="container flex h-16 items-center justify-between px-4 md:px-6">
                    <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-tighter">
                        <span className="text-primary">FitLog</span>Pro
                    </Link>
                    <nav className="flex gap-4">
                        {/* Settings Link Placeholder */}
                        <Link href="/settings" className="text-sm font-medium hover:text-primary transition-colors">
                            Settings
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="flex-1 container px-4 py-6 md:px-6 max-w-2xl mx-auto">
                {children}
            </main>
        </div>
    );
}
