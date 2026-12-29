"use client";

/**
 * @registry-slug cta-banner
 * @registry-name CTA Banner
 * @registry-description A refined call-to-action banner with gradient, glass, and outline variants, full theming, and subtle motion.
 * @registry-category layout
 * @registry-type components:ui
 * @registry-dependency class-variance-authority
 * @registry-dependency framer-motion
 * @registry-is-new
 */

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type CTAColor =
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
export type CTAVariant = "gradient" | "solid" | "glass" | "outline";
export type CTATheme = "default" | "modern" | "clean" | "futuristic" | "brutal" | "halftone";
export type CTAShape = "default" | "square" | "rounded" | "sharp";
export type CTASpacing = "default" | "2x" | "4x" | "6x" | "8x";

interface CTAColorTokens {
  gradient: string;
  solid: string;
  border: string;
  eyebrowBorder: string;
  eyebrowText: string;
  eyebrowDot: string;
  hairline: string;
  subtleBg: string;
}

const colorMap: Record<CTAColor, CTAColorTokens> = {
  default: {
    gradient: "from-white via-zinc-50 to-zinc-100/90 text-zinc-950 dark:from-[#0d0d12] dark:via-[#09090d] dark:to-[#111118] dark:text-zinc-50",
    solid: "bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50",
    border: "border-zinc-200 dark:border-white/10",
    eyebrowBorder: "border-zinc-200 bg-zinc-100/90 dark:border-white/15 dark:bg-white/[0.06]",
    eyebrowText: "text-zinc-700 dark:text-zinc-300",
    eyebrowDot: "bg-zinc-900 dark:bg-zinc-100",
    hairline: "via-zinc-900/20 dark:via-white/30",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,hsl(var(--foreground)/0.05),transparent_70%)]",
  },
  blue: {
    gradient: "from-blue-50 via-blue-100/70 to-indigo-100/80 text-blue-950 dark:from-blue-950/95 dark:via-blue-900/75 dark:to-indigo-950/95 dark:text-white",
    solid: "bg-blue-600 text-white dark:bg-blue-950 dark:text-blue-50",
    border: "border-blue-600/25 dark:border-blue-400/25",
    eyebrowBorder: "border-blue-600/25 bg-blue-500/10 dark:border-blue-400/25 dark:bg-blue-400/10",
    eyebrowText: "text-blue-700 dark:text-blue-300",
    eyebrowDot: "bg-blue-600 dark:bg-blue-400",
    hairline: "via-blue-500/50 dark:via-blue-400/50",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(37,99,235,0.12),transparent_70%)]",
  },
  emerald: {
    gradient: "from-emerald-50 via-emerald-100/70 to-teal-100/80 text-emerald-950 dark:from-emerald-950/95 dark:via-emerald-900/75 dark:to-teal-950/95 dark:text-white",
    solid: "bg-emerald-600 text-white dark:bg-emerald-950 dark:text-emerald-50",
    border: "border-emerald-600/25 dark:border-emerald-400/25",
    eyebrowBorder: "border-emerald-600/25 bg-emerald-500/10 dark:border-emerald-400/25 dark:bg-emerald-400/10",
    eyebrowText: "text-emerald-700 dark:text-emerald-300",
    eyebrowDot: "bg-emerald-600 dark:bg-emerald-400",
    hairline: "via-emerald-500/50 dark:via-emerald-400/50",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(16,185,129,0.12),transparent_70%)]",
  },
  rose: {
    gradient: "from-rose-50 via-rose-100/70 to-pink-100/80 text-rose-950 dark:from-rose-950/95 dark:via-rose-900/75 dark:to-pink-950/95 dark:text-white",
    solid: "bg-rose-600 text-white dark:bg-rose-950 dark:text-rose-50",
    border: "border-rose-500/25 dark:border-rose-400/25",
    eyebrowBorder: "border-rose-500/25 bg-rose-500/10 dark:border-rose-400/25 dark:bg-rose-400/10",
    eyebrowText: "text-rose-700 dark:text-rose-300",
    eyebrowDot: "bg-rose-500 dark:bg-rose-400",
    hairline: "via-rose-500/50 dark:via-rose-400/50",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(244,63,94,0.12),transparent_70%)]",
  },
  amber: {
    gradient: "from-amber-50 via-amber-100/70 to-orange-100/80 text-amber-950 dark:from-amber-950/95 dark:via-amber-900/75 dark:to-orange-950/95 dark:text-white",
    solid: "bg-amber-600 text-white dark:bg-amber-950 dark:text-amber-50",
    border: "border-amber-500/30 dark:border-amber-400/25",
    eyebrowBorder: "border-amber-500/30 bg-amber-500/10 dark:border-amber-400/25 dark:bg-amber-400/10",
    eyebrowText: "text-amber-800 dark:text-amber-300",
    eyebrowDot: "bg-amber-600 dark:bg-amber-400",
    hairline: "via-amber-500/50 dark:via-amber-400/50",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(245,158,11,0.14),transparent_70%)]",
  },
  violet: {
    gradient: "from-violet-50 via-violet-100/70 to-indigo-100/80 text-violet-950 dark:from-violet-950/95 dark:via-violet-900/75 dark:to-indigo-950/95 dark:text-white",
    solid: "bg-violet-600 text-white dark:bg-violet-950 dark:text-violet-50",
    border: "border-violet-600/25 dark:border-violet-400/25",
    eyebrowBorder: "border-violet-600/25 bg-violet-500/10 dark:border-violet-400/25 dark:bg-violet-400/10",
    eyebrowText: "text-violet-700 dark:text-violet-300",
    eyebrowDot: "bg-violet-600 dark:bg-violet-400",
    hairline: "via-violet-500/55 dark:via-violet-400/55",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(124,58,237,0.13),transparent_70%)]",
  },
  indigo: {
    gradient: "from-indigo-50 via-indigo-100/70 to-violet-100/80 text-indigo-950 dark:from-indigo-950/95 dark:via-indigo-900/75 dark:to-violet-950/95 dark:text-white",
    solid: "bg-indigo-600 text-white dark:bg-indigo-950 dark:text-indigo-50",
    border: "border-indigo-600/25 dark:border-indigo-400/25",
    eyebrowBorder: "border-indigo-600/25 bg-indigo-500/10 dark:border-indigo-400/25 dark:bg-indigo-400/10",
    eyebrowText: "text-indigo-700 dark:text-indigo-300",
    eyebrowDot: "bg-indigo-600 dark:bg-indigo-400",
    hairline: "via-indigo-500/55 dark:via-indigo-400/55",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(79,70,229,0.13),transparent_70%)]",
  },
  sky: {
    gradient: "from-sky-50 via-sky-100/70 to-cyan-100/80 text-sky-950 dark:from-sky-950/95 dark:via-sky-900/75 dark:to-cyan-950/95 dark:text-white",
    solid: "bg-sky-600 text-white dark:bg-sky-950 dark:text-sky-50",
    border: "border-sky-500/25 dark:border-sky-400/25",
    eyebrowBorder: "border-sky-500/25 bg-sky-500/10 dark:border-sky-400/25 dark:bg-sky-400/10",
    eyebrowText: "text-sky-700 dark:text-sky-300",
    eyebrowDot: "bg-sky-600 dark:bg-sky-400",
    hairline: "via-sky-500/50 dark:via-sky-400/50",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(14,165,233,0.12),transparent_70%)]",
  },
  slate: {
    gradient: "from-slate-50 via-slate-100/80 to-zinc-200/70 text-slate-950 dark:from-slate-900 dark:via-slate-950 dark:to-zinc-900 dark:text-slate-50",
    solid: "bg-slate-800 text-white dark:bg-slate-900 dark:text-slate-50",
    border: "border-slate-300 dark:border-slate-400/25",
    eyebrowBorder: "border-slate-300 bg-slate-500/10 dark:border-slate-400/25 dark:bg-slate-400/10",
    eyebrowText: "text-slate-700 dark:text-slate-300",
    eyebrowDot: "bg-slate-600 dark:bg-slate-400",
    hairline: "via-slate-400/50",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(100,116,139,0.12),transparent_70%)]",
  },
  orange: {
    gradient: "from-orange-50 via-orange-100/70 to-amber-100/80 text-orange-950 dark:from-orange-950/95 dark:via-orange-900/75 dark:to-red-950/95 dark:text-white",
    solid: "bg-orange-600 text-white dark:bg-orange-950 dark:text-orange-50",
    border: "border-orange-500/30 dark:border-orange-400/25",
    eyebrowBorder: "border-orange-500/30 bg-orange-500/10 dark:border-orange-400/25 dark:bg-orange-400/10",
    eyebrowText: "text-orange-700 dark:text-orange-300",
    eyebrowDot: "bg-orange-600 dark:bg-orange-400",
    hairline: "via-orange-500/50 dark:via-orange-400/50",
    subtleBg: "bg-[radial-gradient(60%_120%_at_50%_0%,rgba(249,115,22,0.12),transparent_70%)]",
  },
};

const shapeMap: Record<CTAShape, string> = {
  default: "rounded-3xl",
  square: "rounded-none",
  rounded: "rounded-[2.25rem]",
  sharp: "rounded-lg",
};

const spacingMap: Record<CTASpacing, string> = {
  default: "px-6 py-12 sm:px-12 sm:py-16 md:px-16 md:py-20",
  "2x": "px-5 py-8 sm:px-8 sm:py-10",
  "4x": "px-6 py-12 sm:px-12 sm:py-16 md:px-16 md:py-20",
  "6x": "px-8 py-14 sm:px-14 sm:py-20 md:px-20 md:py-24",
  "8x": "px-10 py-16 sm:px-16 sm:py-24 md:px-24 md:py-28",
};

const EASE_OUT_QUINT = [0.23, 1, 0.32, 1] as const;

export interface CTABannerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color" | "title"> {
  color?: CTAColor;
  variant?: CTAVariant;
  theme?: CTATheme;
  shape?: CTAShape;
  spacing?: CTASpacing;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Action buttons / links rendered under the copy. */
  actions?: React.ReactNode;
  align?: "center" | "start";
}

const CTABanner = React.forwardRef<HTMLDivElement, CTABannerProps>(
  (
    {
      className,
      color = "default",
      variant = "gradient",
      theme = "default",
      shape = "default",
      spacing = "default",
      eyebrow,
      title,
      description,
      actions,
      align = "center",
      ...props
    },
    ref
  ) => {
    const prefersReducedMotion = useReducedMotion() ?? false;
    const tokens = colorMap[color] ?? colorMap.default;
    const isSolidColored = variant === "solid" && color !== "default";

    const themeClasses = (() => {
      switch (theme) {
        case "modern":
          return cn("border", color === "default" ? "border-border/80" : tokens.border);
        case "clean":
          return cn("border", color === "default" ? "border-border/50" : tokens.border);
        case "futuristic":
          return cn("border", color === "default" ? "border-foreground/20" : tokens.border);
        case "brutal":
          return cn("border-4", color === "default" ? "border-foreground" : tokens.border);
        case "halftone":
          return cn("border-2 border-dashed", color === "default" ? "border-border" : tokens.border);
        case "default":
        default:
          return cn("border", color === "default" ? "border-border" : tokens.border);
      }
    })();

    const surfaceClasses =
      variant === "gradient"
        ? cn("bg-linear-to-br", tokens.gradient)
        : variant === "solid"
          ? tokens.solid
          : variant === "glass"
            ? "bg-white/75 dark:bg-zinc-950/65 backdrop-blur-xl text-foreground"
            : "bg-card text-foreground";

    // Eyebrow & description ALWAYS follow light/dark website mode cleanly
    const eyebrowClasses = isSolidColored
      ? "border-white/25 bg-white/12 text-white/95 dark:border-white/20 dark:bg-white/10"
      : cn(tokens.eyebrowBorder, tokens.eyebrowText);

    const eyebrowDotClasses = isSolidColored
      ? "bg-white"
      : tokens.eyebrowDot;

    return (
      <motion.div
        ref={ref}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.988 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-8%" }}
        transition={{ duration: prefersReducedMotion ? 0.14 : 0.48, ease: EASE_OUT_QUINT }}
        className={cn(
          "relative w-full overflow-hidden transition-[border-color,background-color,border-radius,padding] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          surfaceClasses,
          themeClasses,
          shapeMap[shape],
          spacingMap[spacing],
          className
        )}
        {...(props as React.ComponentProps<typeof motion.div>)}
      >
        {/* Whisper-quiet surface texture (no loud blur blobs or drop shadows) */}
        {!isSolidColored && (
          <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", tokens.subtleBg)} />
        )}

        {(theme === "futuristic" || theme === "halftone") && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 opacity-[0.45]",
              theme === "halftone"
                ? isSolidColored
                  ? "bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:14px_14px]"
                  : "bg-[radial-gradient(hsl(var(--foreground)/0.11)_1px,transparent_1px)] [background-size:14px_14px]"
                : isSolidColored
                  ? "bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:32px_32px]"
                  : "bg-[linear-gradient(to_right,hsl(var(--foreground)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--foreground)/0.05)_1px,transparent_1px)] [background-size:32px_32px]"
            )}
          />
        )}

        {/* Top hairline specular accent */}
        {theme !== "brutal" && theme !== "halftone" && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent to-transparent",
              isSolidColored ? "via-white/45" : tokens.hairline
            )}
          />
        )}

        {/* Subtle corner ticks for futuristic theme */}
        {theme === "futuristic" && (
          <>
            <span aria-hidden="true" className={cn("pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t", isSolidColored ? "border-white/40" : tokens.border)} />
            <span aria-hidden="true" className={cn("pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t", isSolidColored ? "border-white/40" : tokens.border)} />
            <span aria-hidden="true" className={cn("pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l", isSolidColored ? "border-white/40" : tokens.border)} />
            <span aria-hidden="true" className={cn("pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r", isSolidColored ? "border-white/40" : tokens.border)} />
          </>
        )}

        <div
          className={cn(
            "relative z-10 flex flex-col gap-4 max-w-2xl",
            align === "center" ? "items-center text-center mx-auto" : "items-start text-left"
          )}
        >
          {eyebrow && (
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em]",
                theme === "brutal" && "rounded-none border-2 font-bold",
                shape === "square" && "rounded-none",
                shape === "sharp" && "rounded-sm",
                eyebrowClasses
              )}
            >
              <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full shrink-0", eyebrowDotClasses)} />
              {eyebrow}
            </span>
          )}

          <h2
            className={cn(
              "text-2xl sm:text-3xl md:text-[2.5rem] leading-[1.08] tracking-[-0.03em] text-balance",
              theme === "brutal"
                ? "font-mono font-black uppercase tracking-[-0.02em]"
                : theme === "halftone"
                  ? "font-serif font-bold italic"
                  : theme === "clean"
                    ? "font-normal tracking-[-0.025em]"
                    : "font-semibold"
            )}
          >
            {title}
          </h2>

          {description && (
            <p
              className={cn(
                "max-w-[52ch] text-sm sm:text-[15px] leading-relaxed",
                isSolidColored ? "text-white/82" : "text-muted-foreground dark:text-white/70"
              )}
            >
              {description}
            </p>
          )}

          {actions && (
            <div
              className={cn(
                "mt-2 flex flex-wrap items-center gap-3",
                align === "center" ? "justify-center" : "justify-start"
              )}
            >
              {actions}
            </div>
          )}
        </div>
      </motion.div>
    );
  }
);
CTABanner.displayName = "CTABanner";

export { CTABanner };
