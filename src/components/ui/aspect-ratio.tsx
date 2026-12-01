"use client"

/**
 * @registry-slug aspect-ratio
 * @registry-name Aspect Ratio
 * @registry-description A standard Aspect Ratio component.
 * @registry-category ui
 * @registry-type components:ui
 */


import * as React from "react"
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio"
import { cn } from "@/lib/utils"

export type AspectRatioVariant = "16:9" | "4:3" | "1:1" | "21:9" | "3:2" | "9:16";
export type AspectRatioColor =
  | "default"
  | "blue"
  | "emerald"
  | "rose"
  | "amber"
  | "violet"
  | "indigo"
  | "sky"
  | "slate"
  | "orange";

const aspectRatioColors: Record<AspectRatioColor, string> = {
  default: "bg-transparent",
  blue: "ring-1 ring-blue-600/30 bg-blue-50/20 dark:ring-blue-500/30 dark:bg-blue-950/20",
  emerald: "ring-1 ring-emerald-500/30 bg-emerald-50/20 dark:ring-emerald-500/30 dark:bg-emerald-950/20",
  rose: "ring-1 ring-rose-500/30 bg-rose-50/20 dark:ring-rose-500/30 dark:bg-rose-950/20",
  amber: "ring-1 ring-amber-500/30 bg-amber-50/20 dark:ring-amber-500/30 dark:bg-amber-950/20",
  violet: "ring-1 ring-violet-600/30 bg-violet-50/20 dark:ring-violet-500/30 dark:bg-violet-950/20",
  indigo: "ring-1 ring-indigo-600/30 bg-indigo-50/20 dark:ring-indigo-500/30 dark:bg-indigo-950/20",
  sky: "ring-1 ring-sky-500/30 bg-sky-50/20 dark:ring-sky-500/30 dark:bg-sky-950/20",
  slate: "ring-1 ring-slate-600/30 bg-slate-50/20 dark:ring-slate-500/30 dark:bg-slate-900/20",
  orange: "ring-1 ring-orange-500/30 bg-orange-50/20 dark:ring-orange-500/30 dark:bg-orange-950/20",
};

export interface AspectRatioProps extends Omit<React.ComponentPropsWithoutRef<typeof AspectRatioPrimitive.Root>, "color"> {
  variant?: AspectRatioVariant;
  color?: AspectRatioColor;
}

const AspectRatio = React.forwardRef<React.ElementRef<typeof AspectRatioPrimitive.Root>, AspectRatioProps>(
  ({ variant = "16:9", color = "default", className, ratio, ...props }, ref) => {
    let actualRatio = ratio;
    
    // If ratio is not explicitly provided, use the variant
    if (!ratio && variant) {
      switch (variant) {
        case "16:9": actualRatio = 16 / 9; break;
        case "4:3": actualRatio = 4 / 3; break;
        case "1:1": actualRatio = 1; break;
        case "21:9": actualRatio = 21 / 9; break;
        case "3:2": actualRatio = 3 / 2; break;
        case "9:16": actualRatio = 9 / 16; break;
        default: actualRatio = 16 / 9; break;
      }
    }
    
    return <AspectRatioPrimitive.Root ref={ref} ratio={actualRatio} className={cn(aspectRatioColors[color], className)} {...props} />
  }
)
AspectRatio.displayName = "AspectRatio"

export { AspectRatio }
