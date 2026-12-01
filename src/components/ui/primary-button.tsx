/**
 * @registry-slug primary
 * @registry-name Primary Button
 * @registry-description A Future UI Primary Button component.
 * @registry-category ui
 * @registry-dependency framer-motion
 */
"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export type PrimaryButtonVariant = "primary" | "secondary" | "success" | "danger" | "warning" | "info" | "ghost" | "link" | "outline";
export type PrimaryButtonColor = "default" | "blue" | "emerald" | "rose" | "amber" | "violet" | "indigo" | "sky" | "slate" | "orange";
export type PrimaryButtonShape = "default" | "square" | "rounded" | "sharp";
export type PrimaryButtonSpacing = "default" | "2x" | "4x" | "6x" | "8x";

const primarySolidColors: Record<PrimaryButtonColor, string> = {
  default: "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 border border-transparent",
  blue: "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 border border-transparent",
  emerald: "bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 border border-transparent",
  rose: "bg-rose-500 text-white hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-500 border border-transparent",
  amber: "bg-amber-500 text-white hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500 border border-transparent",
  violet: "bg-violet-600 text-white hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 border border-transparent",
  indigo: "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 border border-transparent",
  sky: "bg-sky-500 text-white hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 border border-transparent",
  slate: "bg-slate-600 text-white hover:bg-slate-700 dark:bg-slate-500 dark:hover:bg-slate-600 border border-transparent",
  orange: "bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500 border border-transparent",
};

const primarySecondaryColors: Record<PrimaryButtonColor, string> = {
  default: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 border border-transparent",
  blue: "bg-blue-100 text-blue-900 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-100 dark:hover:bg-blue-900/60 border border-transparent",
  emerald: "bg-emerald-100 text-emerald-900 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-100 dark:hover:bg-emerald-900/60 border border-transparent",
  rose: "bg-rose-100 text-rose-900 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-100 dark:hover:bg-rose-900/60 border border-transparent",
  amber: "bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-100 dark:hover:bg-amber-900/60 border border-transparent",
  violet: "bg-violet-100 text-violet-900 hover:bg-violet-200 dark:bg-violet-900/40 dark:text-violet-100 dark:hover:bg-violet-900/60 border border-transparent",
  indigo: "bg-indigo-100 text-indigo-900 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-100 dark:hover:bg-indigo-900/60 border border-transparent",
  sky: "bg-sky-100 text-sky-900 hover:bg-sky-200 dark:bg-sky-900/40 dark:text-sky-100 dark:hover:bg-sky-900/60 border border-transparent",
  slate: "bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-900/40 dark:text-slate-100 dark:hover:bg-slate-900/60 border border-transparent",
  orange: "bg-orange-100 text-orange-900 hover:bg-orange-200 dark:bg-orange-900/40 dark:text-orange-100 dark:hover:bg-orange-900/60 border border-transparent",
};

const primaryOutlineColors: Record<PrimaryButtonColor, string> = {
  default: "bg-transparent text-foreground border border-input hover:bg-accent hover:text-accent-foreground",
  blue: "bg-transparent text-blue-600 border border-blue-600 hover:bg-blue-50 dark:text-blue-500 dark:border-blue-500 dark:hover:bg-blue-950/40",
  emerald: "bg-transparent text-emerald-600 border border-emerald-500 hover:bg-emerald-50 dark:text-emerald-500 dark:border-emerald-500 dark:hover:bg-emerald-950/40",
  rose: "bg-transparent text-rose-600 border border-rose-500 hover:bg-rose-50 dark:text-rose-500 dark:border-rose-500 dark:hover:bg-rose-950/40",
  amber: "bg-transparent text-amber-600 border border-amber-500 hover:bg-amber-50 dark:text-amber-500 dark:border-amber-500 dark:hover:bg-amber-950/40",
  violet: "bg-transparent text-violet-600 border border-violet-600 hover:bg-violet-50 dark:text-violet-500 dark:border-violet-500 dark:hover:bg-violet-950/40",
  indigo: "bg-transparent text-indigo-600 border border-indigo-600 hover:bg-indigo-50 dark:text-indigo-500 dark:border-indigo-500 dark:hover:bg-indigo-950/40",
  sky: "bg-transparent text-sky-600 border border-sky-500 hover:bg-sky-50 dark:text-sky-500 dark:border-sky-500 dark:hover:bg-sky-950/40",
  slate: "bg-transparent text-slate-600 border border-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:border-slate-500 dark:hover:bg-slate-900/40",
  orange: "bg-transparent text-orange-600 border border-orange-500 hover:bg-orange-50 dark:text-orange-500 dark:border-orange-500 dark:hover:bg-orange-950/40",
};

const primaryGhostColors: Record<PrimaryButtonColor, string> = {
  default: "bg-transparent text-foreground hover:bg-accent border border-transparent",
  blue: "bg-transparent text-blue-600 hover:bg-blue-50 dark:text-blue-500 dark:hover:bg-blue-900/20 border border-transparent",
  emerald: "bg-transparent text-emerald-600 hover:bg-emerald-50 dark:text-emerald-500 dark:hover:bg-emerald-900/20 border border-transparent",
  rose: "bg-transparent text-rose-600 hover:bg-rose-50 dark:text-rose-500 dark:hover:bg-rose-900/20 border border-transparent",
  amber: "bg-transparent text-amber-600 hover:bg-amber-50 dark:text-amber-500 dark:hover:bg-amber-900/20 border border-transparent",
  violet: "bg-transparent text-violet-600 hover:bg-violet-50 dark:text-violet-500 dark:hover:bg-violet-900/20 border border-transparent",
  indigo: "bg-transparent text-indigo-600 hover:bg-indigo-50 dark:text-indigo-500 dark:hover:bg-indigo-900/20 border border-transparent",
  sky: "bg-transparent text-sky-600 hover:bg-sky-50 dark:text-sky-500 dark:hover:bg-sky-900/20 border border-transparent",
  slate: "bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/40 border border-transparent",
  orange: "bg-transparent text-orange-600 hover:bg-orange-50 dark:text-orange-500 dark:hover:bg-orange-900/20 border border-transparent",
};

const primaryLinkColors: Record<PrimaryButtonColor, string> = {
  default: "bg-transparent text-primary underline-offset-4 hover:underline border border-transparent",
  blue: "bg-transparent text-blue-600 dark:text-blue-500 underline-offset-4 hover:underline border border-transparent",
  emerald: "bg-transparent text-emerald-600 dark:text-emerald-500 underline-offset-4 hover:underline border border-transparent",
  rose: "bg-transparent text-rose-600 dark:text-rose-500 underline-offset-4 hover:underline border border-transparent",
  amber: "bg-transparent text-amber-600 dark:text-amber-500 underline-offset-4 hover:underline border border-transparent",
  violet: "bg-transparent text-violet-600 dark:text-violet-500 underline-offset-4 hover:underline border border-transparent",
  indigo: "bg-transparent text-indigo-600 dark:text-indigo-500 underline-offset-4 hover:underline border border-transparent",
  sky: "bg-transparent text-sky-600 dark:text-sky-500 underline-offset-4 hover:underline border border-transparent",
  slate: "bg-transparent text-slate-600 dark:text-slate-400 underline-offset-4 hover:underline border border-transparent",
  orange: "bg-transparent text-orange-600 dark:text-orange-500 underline-offset-4 hover:underline border border-transparent",
};

export interface PrimaryButtonProps extends Omit<HTMLMotionProps<"button">, "color"> {
  variant?: PrimaryButtonVariant;
  color?: PrimaryButtonColor;
  shape?: PrimaryButtonShape;
  spacing?: PrimaryButtonSpacing;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const PrimaryButton = React.memo(React.forwardRef<HTMLButtonElement, PrimaryButtonProps>(
  ({ 
    className, 
    children, 
    variant = "primary",
    color = "default",
    shape = "default",
    spacing = "default",
    startIcon,
    endIcon,
    disabled,
    ...props 
  }, ref) => {
    
    const getShapeStyles = () => {
      switch (shape) {
        case "square": return "rounded-none";
        case "sharp": return "rounded-[2px]";
        case "rounded": return "rounded-full";
        case "default": return "rounded-md";
      }
    };

    const getSpacingStyles = () => {
      switch (spacing) {
        case "2x": return "h-8 px-4 text-xs gap-1.5";
        case "4x": return "h-10 px-5 text-sm gap-2";
        case "6x": return "h-12 px-8 text-base gap-2.5";
        case "8x": return "h-14 px-10 text-lg gap-3";
        default: return "h-10 px-6 text-sm gap-2";
      }
    };

    const getVariantStyles = () => {
      switch (variant) {
        case "primary": return primarySolidColors[color];
        case "secondary": return primarySecondaryColors[color];
        case "success": return "bg-emerald-500 text-white hover:bg-emerald-600 border border-transparent";
        case "danger": return "bg-rose-500 text-white hover:bg-rose-600 border border-transparent";
        case "warning": return "bg-amber-500 text-white hover:bg-amber-600 border border-transparent";
        case "info": return "bg-sky-500 text-white hover:bg-sky-600 border border-transparent";
        case "ghost": return primaryGhostColors[color];
        case "outline": return primaryOutlineColors[color];
        case "link": return primaryLinkColors[color];
        default: return primarySolidColors[color];
      }
    };

    return (
      <motion.button
        ref={ref}
        whileHover={!disabled && variant !== "link" ? { scale: 1.02 } : {}}
        whileTap={!disabled ? { scale: 0.98 } : {}}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center cursor-pointer select-none transition-colors duration-200",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
          "w-full sm:w-auto font-medium",
          getVariantStyles(),
          getShapeStyles(),
          getSpacingStyles(),
          className
        )}
        {...props}
      >
        {startIcon && <span className="flex items-center justify-center shrink-0">{startIcon}</span>}
        <span className="relative z-10 whitespace-nowrap">{children as React.ReactNode}</span>
        {endIcon && <span className="flex items-center justify-center shrink-0">{endIcon}</span>}
      </motion.button>
    );
  }
));
PrimaryButton.displayName = "PrimaryButton";