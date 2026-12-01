/**
 * @registry-slug kbd
 * @registry-name Kbd
 * @registry-description A keyboard-key chip for shortcuts, with sizes and key-combo grouping.
 * @registry-category utility
 * @registry-type components:ui
 * @registry-dependency class-variance-authority
 * @registry-is-new
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const kbdVariants = cva(
  "inline-flex select-none items-center justify-center rounded-md border font-mono font-semibold transition-colors",
  {
    variants: {
      size: {
        sm: "h-5 min-w-5 px-1 text-[10px]",
        md: "h-6 min-w-6 px-1.5 text-xs",
        lg: "h-7 min-w-7 px-2 text-sm",
      },
      color: {
        default: "border-border bg-muted/60 text-muted-foreground",
        blue: "border-blue-600/30 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/40 dark:text-blue-300",
        emerald: "border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300",
        rose: "border-rose-500/30 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300",
        amber: "border-amber-500/30 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300",
        violet: "border-violet-600/30 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-950/40 dark:text-violet-300",
        indigo: "border-indigo-600/30 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-950/40 dark:text-indigo-300",
        sky: "border-sky-500/30 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/40 dark:text-sky-300",
        slate: "border-slate-600/30 bg-slate-100 text-slate-700 dark:border-slate-500/30 dark:bg-slate-900/50 dark:text-slate-300",
        orange: "border-orange-500/30 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-950/40 dark:text-orange-300",
      },
    },
    defaultVariants: { size: "md", color: "default" },
  }
);

export interface KbdProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "color">,
    VariantProps<typeof kbdVariants> {}

const Kbd = React.forwardRef<HTMLElement, KbdProps>(({ className, size, color = "default", ...props }, ref) => (
  <kbd ref={ref} className={cn(kbdVariants({ size, color }), className)} {...props} />
));
Kbd.displayName = "Kbd";

export interface KbdGroupProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  /** Keys of the combo, e.g. ["⌘", "K"]. */
  keys: string[];
  size?: KbdProps["size"];
  color?: KbdProps["color"];
  separator?: React.ReactNode;
}

const KbdGroup = ({ className, keys, size = "md", color = "default", separator = "+", ...props }: KbdGroupProps) => (
  <span className={cn("inline-flex items-center gap-1", className)} {...props}>
    {keys.map((key, i) => (
      <React.Fragment key={`${key}-${i}`}>
        {i > 0 && <span className="text-[10px] text-muted-foreground/60">{separator}</span>}
        <Kbd size={size} color={color}>{key}</Kbd>
      </React.Fragment>
    ))}
  </span>
);

export { Kbd, KbdGroup, kbdVariants };
