"use client";

/**
 * @registry-slug perspective-grid
 * @registry-name Perspective Grid
 * @registry-description A Future UI Perspective Grid component.
 * @registry-category ui
 */

import React from "react";
import { cn } from "@/lib/utils";

export type PerspectiveGridColor =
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
export type PerspectiveGridShape = "default" | "square" | "rounded" | "sharp";
export type PerspectiveGridSpacing = "default" | "2x" | "4x" | "6x" | "8x";
export type PerspectiveGridVariant = "solid" | "outline" | "ghost" | "neon" | "retro";
export type PerspectiveGridSize = "sm" | "md" | "lg";

export interface PerspectiveGridProps {
  className?: string;
  gridLineGap?: number;
  showOverlay?: boolean;
  fadeRadius?: number;
  color?: PerspectiveGridColor;
  shape?: PerspectiveGridShape;
  spacing?: PerspectiveGridSpacing;
  variant?: PerspectiveGridVariant;
  size?: PerspectiveGridSize;
}

const lineColorHexMap: Record<PerspectiveGridColor, string> = {
  default: "currentColor",
  blue: "#2563eb",
  emerald: "#10b981",
  rose: "#f43f5e",
  amber: "#f59e0b",
  violet: "#7c3aed",
  indigo: "#4f46e5",
  sky: "#0ea5e9",
  slate: "#64748b",
  orange: "#f97316",
};

const neonGradientCssMap: Record<PerspectiveGridColor, string> = {
  default: "linear-gradient(135deg, #22d3ee 0%, #6366f1 50%, #a855f7 100%)",
  blue: "linear-gradient(135deg, #60a5fa 0%, #2563eb 50%, #22d3ee 100%)",
  emerald: "linear-gradient(135deg, #34d399 0%, #059669 50%, #2dd4bf 100%)",
  rose: "linear-gradient(135deg, #fb7185 0%, #e11d48 50%, #f472b6 100%)",
  amber: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #f97316 100%)",
  violet: "linear-gradient(135deg, #a78bfa 0%, #7c3aed 50%, #e879f9 100%)",
  indigo: "linear-gradient(135deg, #818cf8 0%, #4f46e5 50%, #3b82f6 100%)",
  sky: "linear-gradient(135deg, #7dd3fc 0%, #0ea5e9 50%, #3b82f6 100%)",
  slate: "linear-gradient(135deg, #cbd5e1 0%, #64748b 50%, #94a3b8 100%)",
  orange: "linear-gradient(135deg, #fdba74 0%, #f97316 50%, #ef4444 100%)",
};

const getShapeClass = (shape: PerspectiveGridShape) => {
  switch (shape) {
    case "square":
      return "rounded-none";
    case "sharp":
      return "rounded-md";
    case "rounded":
      return "rounded-2xl";
    case "default":
    default:
      return "rounded-none";
  }
};

const getSpacingValue = (spacing: PerspectiveGridSpacing, defaultGap: number) => {
  if (defaultGap !== 60) return defaultGap;
  switch (spacing) {
    case "2x":
      return 32;
    case "4x":
      return 48;
    case "6x":
      return 68;
    case "8x":
      return 92;
    default:
      return 56;
  }
};

const getSizeValue = (size: PerspectiveGridSize) => {
  switch (size) {
    case "sm":
      return 1;
    case "md":
      return 2;
    case "lg":
      return 3.5;
    default:
      return 1;
  }
};

export const PerspectiveGrid = React.memo(function PerspectiveGrid({
  className,
  gridLineGap = 60,
  showOverlay = true,
  fadeRadius = 82,
  color = "default",
  shape = "default",
  spacing = "default",
  variant = "solid",
  size = "sm",
}: PerspectiveGridProps) {
  const shapeClass = getShapeClass(shape);
  const actualGap = getSpacingValue(spacing, gridLineGap);
  const actualThickness = getSizeValue(size);

  const isNeon = variant === "neon";
  const isRetro = variant === "retro";
  const baseOpacity =
    variant === "ghost"
      ? 0.18
      : variant === "outline"
        ? 0.65
        : variant === "retro"
          ? 0.6
          : variant === "neon"
            ? 0.9
            : 0.35;

  const linePaint = isNeon ? "black" : lineColorHexMap[color] ?? "currentColor";

  const gridLinesImage = `
    repeating-linear-gradient(
      to right,
      ${linePaint} 0px,
      ${linePaint} ${actualThickness}px,
      transparent ${actualThickness}px,
      transparent ${actualGap}px
    ),
    repeating-linear-gradient(
      to bottom,
      ${linePaint} 0px,
      ${linePaint} ${actualThickness}px,
      transparent ${actualThickness}px,
      transparent ${actualGap}px
    )
  `;

  return (
    <div
      className={cn(
        "relative w-full h-full flex-1 min-h-0 overflow-hidden bg-background text-foreground",
        shapeClass,
        className
      )}
      style={{
        perspective: isRetro ? "700px" : "1200px",
        transformStyle: "preserve-3d",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute origin-center"
        style={{
          left: "50%",
          top: isRetro ? "62%" : "50%",
          width: "220%",
          height: "220%",
          opacity: baseOpacity,
          transform: isRetro
            ? "translate(-50%, -50%) rotateX(68deg)"
            : "translate(-50%, -50%) rotateX(42deg) rotateY(-6deg) rotateZ(18deg) scale(1.15)",
          transformStyle: "preserve-3d",
          transition: "transform 360ms cubic-bezier(0.23, 1, 0.32, 1), opacity 220ms ease",
          ...(isNeon
            ? {
                backgroundImage: neonGradientCssMap[color] ?? neonGradientCssMap.default,
                WebkitMaskImage: gridLinesImage,
                maskImage: gridLinesImage,
              }
            : {
                backgroundImage: gridLinesImage,
              }),
        }}
      />

      {showOverlay && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background: isRetro
              ? `linear-gradient(to bottom, hsl(var(--background)) 0%, hsl(var(--background) / 0.65) 26%, transparent 56%, hsl(var(--background) / 0.92) 100%)`
              : `radial-gradient(ellipse at center, transparent 22%, hsl(var(--background)) ${fadeRadius}%)`,
          }}
        />
      )}
    </div>
  );
});
PerspectiveGrid.displayName = "PerspectiveGrid";

export default React.memo(PerspectiveGrid);
