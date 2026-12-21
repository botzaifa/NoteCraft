"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useSiteTheme } from "./ThemeProvider";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useSiteTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Switch website to light mode" : "Switch website to dark mode"}
      aria-label={isDark ? "Switch website to light mode" : "Switch website to dark mode"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:border-neutral-700 transition-colors cursor-pointer ${
        compact ? "h-8 w-8 p-0" : "px-2.5 py-1.5 text-[13px] font-medium"
      }`}
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 text-amber-400" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-neutral-500" />
      )}
    </button>
  );
}
