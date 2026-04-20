"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={cn("w-14 h-8 rounded-full bg-muted animate-pulse", className)} />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative w-14 h-8 rounded-full p-1 transition-colors duration-500 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
        isDark ? "bg-primary/20 hover:bg-primary/30" : "bg-muted hover:bg-muted/80",
        className
      )}
      aria-label="Toggle theme"
    >
      <div
        className={cn(
          "absolute top-1 left-1 w-6 h-6 rounded-full bg-background shadow-md flex items-center justify-center transition-all duration-500 ease-spring",
          isDark ? "translate-x-6 rotate-0" : "translate-x-0 rotate-180"
        )}
      >
        {isDark ? (
          <Moon className="w-3.5 h-3.5 text-primary animate-in zoom-in duration-300" />
        ) : (
          <Sun className="w-4 h-4 text-amber-500 animate-in zoom-in duration-300" />
        )}
      </div>
      
      {/* Visual indicators */}
      <div className="flex items-center justify-between px-2 h-full w-full opacity-40">
        <Sun className={cn("w-3 h-3 transition-opacity duration-300", isDark ? "opacity-100" : "opacity-0")} />
        <Moon className={cn("w-3 h-3 transition-opacity duration-300", isDark ? "opacity-0" : "opacity-100")} />
      </div>
    </button>
  );
}
