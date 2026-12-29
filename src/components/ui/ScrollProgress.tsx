/**
 * @registry-slug scroll-progress
 * @registry-name Scroll Progress
 * @registry-description A high-performance scroll progress indicator with smooth spring-based animations powered by Framer Motion.
 * @registry-category ui
 * @registry-dependency framer-motion
 */
"use client";

import * as React from "react";
import { motion, type MotionStyle, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

export type ScrollProgressColor =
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
export type ScrollProgressSize = "sm" | "md" | "lg" | "xl" | "2xl";
export type ScrollProgressTheme =
  | "default"
  | "modern"
  | "clean"
  | "futuristic"
  | "brutal"
  | "halftone";
export type ScrollProgressShape = "default" | "square" | "rounded" | "sharp";

export interface ScrollProgressProps {
  container?: React.RefObject<HTMLElement | null>;
  className?: string;
  trackClassName?: string;
  color?: ScrollProgressColor;
  size?: ScrollProgressSize;
  theme?: ScrollProgressTheme;
  shape?: ScrollProgressShape;
  position?: "fixed" | "absolute" | "sticky";
  showTrack?: boolean;
}

const COLOR_HEX_MAP: Record<ScrollProgressColor, string> = {
  default: "hsl(var(--foreground))",
  blue: "#2563eb",
  emerald: "#10b981",
  rose: "#f43f5e",
  amber: "#f59e0b",
  violet: "#7c3aed",
  indigo: "#4f46e5",
  sky: "#0ea5e9",
  slate: "#475569",
  orange: "#f97316",
};

const SIZE_PX_MAP: Record<ScrollProgressSize, number> = {
  sm: 2,
  md: 4,
  lg: 6,
  xl: 10,
  "2xl": 14,
};

const SHAPE_RADIUS_MAP: Record<ScrollProgressShape, number> = {
  default: 0,
  square: 0,
  sharp: 2,
  rounded: 9999,
};

export const ScrollProgress = React.memo(function ScrollProgress({
  container,
  className,
  trackClassName,
  color = "default",
  size = "md",
  theme = "default",
  shape = "default",
  position = "fixed",
  showTrack = false,
}: ScrollProgressProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const springScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const activeScaleX = prefersReducedMotion ? scrollYProgress : springScaleX;
  const barColor = COLOR_HEX_MAP[color] ?? COLOR_HEX_MAP.default;
  const heightPx = SIZE_PX_MAP[size] ?? SIZE_PX_MAP.md;
  const radiusPx = SHAPE_RADIUS_MAP[shape] ?? 0;

  const positionClass =
    position === "fixed"
      ? "fixed top-0 left-0 right-0 z-[9999]"
      : position === "sticky"
        ? "sticky top-0 left-0 right-0 z-30"
        : "absolute top-0 left-0 right-0 z-30";

  const barStyle: MotionStyle = {
    scaleX: activeScaleX,
    transformOrigin: "left center",
    height: heightPx,
    borderRadius: radiusPx,
    backgroundColor: theme === "halftone" ? undefined : barColor,
    backgroundImage:
      theme === "halftone"
        ? `repeating-linear-gradient(90deg, ${barColor} 0px, ${barColor} 6px, transparent 6px, transparent 10px)`
        : theme === "futuristic"
          ? `linear-gradient(90deg, hsl(var(--foreground) / 0.35), ${barColor})`
          : undefined,
    opacity: theme === "modern" ? 0.9 : 1,
  };

  const trackStyle: React.CSSProperties = {
    height: heightPx,
    borderRadius: radiusPx,
    backgroundColor:
      theme === "brutal"
        ? "hsl(var(--foreground) / 0.16)"
        : "hsl(var(--muted-foreground) / 0.18)",
    borderBottom:
      theme === "brutal"
        ? "2px solid hsl(var(--foreground))"
        : theme === "clean"
          ? "1px solid hsl(var(--border) / 0.5)"
          : undefined,
    backdropFilter: theme === "modern" ? "blur(8px)" : undefined,
    WebkitBackdropFilter: theme === "modern" ? "blur(8px)" : undefined,
  };

  const shouldRenderTrack =
    showTrack || theme === "brutal" || theme === "modern" || theme === "clean";

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none", positionClass, trackClassName)}
      style={shouldRenderTrack ? trackStyle : { height: heightPx }}
    >
      <motion.div
        className={cn("w-full will-change-transform", className)}
        style={barStyle}
      />
    </div>
  );
});

ScrollProgress.displayName = "ScrollProgress";
export default ScrollProgress;
