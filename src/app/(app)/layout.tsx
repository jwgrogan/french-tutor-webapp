"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSession } from "@/hooks/use-session";

const navItems = [
  { href: "/dashboard", label: "Home", mobileLabel: "Home" },
  { href: "/modules", label: "Modules", mobileLabel: "Study" },
  { href: "/vocab", label: "Vocabulary", mobileLabel: "Vocab" },
  { href: "/speak", label: "Speaking", mobileLabel: "Speak" },
  { href: "/progress", label: "Progress", mobileLabel: "Stats" },
  { href: "/classroom", label: "Classroom", mobileLabel: "Import" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Please sign in to continue</p>
          <Link href="/sign-in" className="text-primary underline">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm sm:hidden safe-area-pb">
        <div className="flex justify-around py-2 pb-[env(safe-area-inset-bottom,0px)]">
          {navItems.slice(0, 5).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center px-2 py-1.5 text-xs min-w-[3rem] rounded-lg transition-colors",
                pathname.startsWith(item.href)
                  ? "text-primary font-medium"
                  : "text-muted-foreground active:bg-muted",
              )}
            >
              {item.mobileLabel}
            </Link>
          ))}
        </div>
      </nav>

      {/* Desktop top nav */}
      <header className="hidden sm:block border-b">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
          <Link href="/dashboard" className="font-bold text-lg">
            French Tutor
          </Link>
          <nav className="flex gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm transition-colors",
                  pathname.startsWith(item.href)
                    ? "text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 pb-20 sm:pb-6">
        {children}
      </main>
    </div>
  );
}
