"use client";

/**
 * @registry-slug dot-background
 * @registry-name Dot Background
 * @registry-description A Future UI Dot Background component.
 * @registry-category ui
 */

import React from "react";
import { cn } from "@/lib/utils";

export type DotBackgroundColor =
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
export type DotBackgroundSize = "default" | "sm" | "md" | "lg" | "xl";
export type DotBackgroundTheme = "default" | "modern" | "clean";

export interface DotBackgroundProps {
  className?: string;
  dotSize?: number;
  gap?: number;
  dotColor?: string;
  maskOpacity?: number;
  children?: React.ReactNode;
  color?: DotBackgroundColor;
  size?: DotBackgroundSize;
  theme?: DotBackgroundTheme;
}

const colorThemeMap: Record<DotBackgroundColor, { dotColor: string }> = {
  default: { dotColor: "currentColor" },
  blue: { dotColor: "#2563eb" },
  emerald: { dotColor: "#10b981" },
  rose: { dotColor: "#f43f5e" },
  amber: { dotColor: "#f59e0b" },
  violet: { dotColor: "#7c3aed" },
  indigo: { dotColor: "#4f46e5" },
  sky: { dotColor: "#0ea5e9" },
  slate: { dotColor: "#64748b" },
  orange: { dotColor: "#f97316" },
};

const getSizeConfig = (size: DotBackgroundSize, defaultDotSize: number, defaultGap: number) => {
  if (defaultDotSize !== 1 || defaultGap !== 20) return { dotSize: defaultDotSize, gap: defaultGap };
  switch (size) {
    case "sm":
      return { dotSize: 1, gap: 12 };
    case "md":
      return { dotSize: 1.5, gap: 18 };
    case "lg":
      return { dotSize: 2, gap: 24 };
    case "xl":
      return { dotSize: 2.5, gap: 32 };
    default:
      return { dotSize: 1.25, gap: 20 };
  }
};

const getThemeConfig = (theme: DotBackgroundTheme, maskOpacity: number) => {
  switch (theme) {
    case "modern":
      return {
        maskImage: "radial-gradient(ellipse 75% 70% at 50% 45%, black 35%, transparent 100%)",
        opacity: Math.min(1, maskOpacity * 1.25),
      };
    case "clean":
      return {
        maskImage: "none",
        opacity: maskOpacity * 0.55,
      };
    case "default":
    default:
      return {
        maskImage: "radial-gradient(ellipse at center, black 15%, transparent 82%)",
        opacity: maskOpacity,
      };
  }
};

export const DotBackground: React.FC<DotBackgroundProps> = React.memo(
  ({
    className,
    dotSize = 1,
    gap = 20,
    dotColor,
    maskOpacity = 0.5,
    children,
    color = "default",
    size = "default",
    theme = "default",
  }) => {
    const activeTheme = colorThemeMap[color] ?? colorThemeMap.default;
    const actualDotColor = dotColor || (color === "default" ? "currentColor" : activeTheme.dotColor);
    const sizeConfig = getSizeConfig(size, dotSize, gap);
    const themeConfig = getThemeConfig(theme, maskOpacity);

    return (
      <div
        className={cn(
          "relative w-full h-full flex-1 min-h-0 overflow-hidden flex items-center justify-center bg-background text-foreground transition-colors duration-200",
          className
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-[opacity,background-size] duration-200"
          style={{
            backgroundImage: `radial-gradient(${actualDotColor} ${sizeConfig.dotSize}px, transparent ${sizeConfig.dotSize}px)`,
            backgroundSize: `${sizeConfig.gap}px ${sizeConfig.gap}px`,
            maskImage: themeConfig.maskImage,
            WebkitMaskImage: themeConfig.maskImage,
            opacity: themeConfig.opacity,
          }}
        />

        <div className="relative z-10 w-full h-full flex-1 min-h-0 flex items-center justify-center">
          {children}
        </div>
      </div>
    );
  }
);
DotBackground.displayName = "DotBackground";
