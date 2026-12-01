/**
 * @registry-slug theme-toggle
 * @registry-name Theme Toggle
 * @registry-description An animated dark/light mode toggle that flips the `dark` class and persists the choice.
 * @registry-category utility
 * @registry-type components:ui
 * @registry-dependency class-variance-authority
 * @registry-dependency framer-motion
 * @registry-dependency lucide-react
 * @registry-is-new
 */
"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "fui-theme";

const toggleVariants = cva(
  "relative inline-flex items-center justify-center overflow-hidden border border-border/60 text-foreground transition-colors duration-300 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
  {
    variants: {
      size: {
        sm: "h-8 w-8 [&_svg]:size-4",
        md: "h-10 w-10 [&_svg]:size-[18px]",
        lg: "h-12 w-12 [&_svg]:size-5",
      },
      shape: {
        default: "rounded-xl",
        square: "rounded-none",
        rounded: "rounded-full",
        sharp: "rounded-[2px]",
      },
      color: {
        default: "border-border/60 text-foreground hover:bg-muted/60",
        blue: "border-blue-600/40 text-blue-600 hover:bg-blue-50 dark:border-blue-500/40 dark:text-blue-400 dark:hover:bg-blue-950/40",
        emerald: "border-emerald-500/40 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-400 dark:hover:bg-emerald-950/40",
        rose: "border-rose-500/40 text-rose-600 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-400 dark:hover:bg-rose-950/40",
        amber: "border-amber-500/40 text-amber-600 hover:bg-amber-50 dark:border-amber-500/40 dark:text-amber-400 dark:hover:bg-amber-950/40",
        violet: "border-violet-600/40 text-violet-600 hover:bg-violet-50 dark:border-violet-500/40 dark:text-violet-400 dark:hover:bg-violet-950/40",
        indigo: "border-indigo-600/40 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-500/40 dark:text-indigo-400 dark:hover:bg-indigo-950/40",
        sky: "border-sky-500/40 text-sky-600 hover:bg-sky-50 dark:border-sky-500/40 dark:text-sky-400 dark:hover:bg-sky-950/40",
        slate: "border-slate-600/40 text-slate-600 hover:bg-slate-100 dark:border-slate-500/40 dark:text-slate-400 dark:hover:bg-slate-900/50",
        orange: "border-orange-500/40 text-orange-600 hover:bg-orange-50 dark:border-orange-500/40 dark:text-orange-400 dark:hover:bg-orange-950/40",
      },
    },
    defaultVariants: { size: "md", shape: "default", color: "default" },
  }
);

export interface ThemeToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    VariantProps<typeof toggleVariants> {
  /** Called after the theme changes with the new mode. */
  onThemeChange?: (theme: "light" | "dark") => void;
}

const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(
  ({ className, size, shape, color = "default", onThemeChange, onClick, ...props }, ref) => {
    const [mounted, setMounted] = React.useState(false);
    const [isDark, setIsDark] = React.useState(false);

    React.useEffect(() => {
      setMounted(true);
      setIsDark(document.documentElement.classList.contains("dark"));
    }, []);

    const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
      const next = !isDark;
      setIsDark(next);
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
      } catch {
        // Storage may be unavailable (private mode); the toggle still works for the session.
      }
      onThemeChange?.(next ? "dark" : "light");
      onClick?.(e);
    };

    return (
      <button
        ref={ref}
        type="button"
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggle}
        className={cn(toggleVariants({ size, shape, color }), className)}
        {...props}
      >
        <AnimatePresence mode="wait" initial={false}>
          {mounted && (
            <motion.span
              key={isDark ? "moon" : "sun"}
              initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="flex items-center justify-center"
            >
              {isDark ? <Moon /> : <Sun />}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    );
  }
);
ThemeToggle.displayName = "ThemeToggle";

/**
 * Inline script snippet you can place in your root layout <head> to apply the
 * persisted theme before hydration and avoid a flash of the wrong theme.
 */
const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export { ThemeToggle, themeInitScript };
