"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { cn } from "@/lib/utils";

const wrap = (min: number, max: number, v: number) => {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
};

export type MarqueeTrackColor =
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
export type MarqueeTrackShape = "default" | "square" | "rounded" | "sharp";
export type MarqueeTrackSpacing = "default" | "2x" | "4x" | "6x" | "8x";

export interface MarqueeTrackProps {
  items?: any[];
  renderItem?: (item: any, index: number, skewX: any, rotateZ: any) => React.ReactNode;
  children?: React.ReactNode;
  baseVelocity?: number;
  paused?: boolean;
  className?: string;
  containerRef?: React.RefObject<HTMLElement | null>;
  color?: MarqueeTrackColor;
  shape?: MarqueeTrackShape;
  spacing?: MarqueeTrackSpacing;
  velocityBoost?: number;
}

const ACCENT_HEX: Record<
  MarqueeTrackColor,
  { stop1: string; stop2: string; tint: string; border: string }
> = {
  default: {
    stop1: "hsl(var(--foreground))",
    stop2: "hsl(var(--muted-foreground))",
    tint: "hsl(var(--foreground) / 0.06)",
    border: "hsl(var(--border))",
  },
  blue: {
    stop1: "#2563eb",
    stop2: "#6366f1",
    tint: "rgba(37, 99, 235, 0.12)",
    border: "rgba(59, 130, 246, 0.35)",
  },
  emerald: {
    stop1: "#10b981",
    stop2: "#14b8a6",
    tint: "rgba(16, 185, 129, 0.12)",
    border: "rgba(16, 185, 129, 0.35)",
  },
  rose: {
    stop1: "#f43f5e",
    stop2: "#ec4899",
    tint: "rgba(244, 63, 94, 0.12)",
    border: "rgba(244, 63, 94, 0.35)",
  },
  amber: {
    stop1: "#f59e0b",
    stop2: "#f97316",
    tint: "rgba(245, 158, 11, 0.12)",
    border: "rgba(245, 158, 11, 0.38)",
  },
  violet: {
    stop1: "#7c3aed",
    stop2: "#a855f7",
    tint: "rgba(124, 58, 237, 0.12)",
    border: "rgba(139, 92, 246, 0.36)",
  },
  indigo: {
    stop1: "#4f46e5",
    stop2: "#3b82f6",
    tint: "rgba(79, 70, 229, 0.12)",
    border: "rgba(99, 102, 241, 0.36)",
  },
  sky: {
    stop1: "#0ea5e9",
    stop2: "#06b6d4",
    tint: "rgba(14, 165, 233, 0.12)",
    border: "rgba(14, 165, 233, 0.36)",
  },
  slate: {
    stop1: "#475569",
    stop2: "#64748b",
    tint: "rgba(71, 85, 105, 0.12)",
    border: "rgba(100, 116, 139, 0.35)",
  },
  orange: {
    stop1: "#f97316",
    stop2: "#f59e0b",
    tint: "rgba(249, 115, 22, 0.12)",
    border: "rgba(249, 115, 22, 0.38)",
  },
};

const SHAPE_RADIUS_PX: Record<MarqueeTrackShape, number> = {
  square: 0,
  sharp: 6,
  rounded: 14,
  default: 18,
};

const SPACING_CONFIG: Record<MarqueeTrackSpacing, { width: number; padding: number }> = {
  "2x": { width: 220, padding: 14 },
  "4x": { width: 264, padding: 18 },
  default: { width: 312, padding: 22 },
  "6x": { width: 368, padding: 28 },
  "8x": { width: 420, padding: 34 },
};

const MarqueeTrack = ({
  items = [],
  renderItem,
  children,
  baseVelocity = -0.05,
  paused = false,
  className = "",
  containerRef,
  color = "default",
  shape = "default",
  spacing = "default",
  velocityBoost = 0,
}: MarqueeTrackProps) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll(containerRef ? { container: containerRef } : undefined);
  const scrollVelocity = useVelocity(scrollY);

  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 42,
    stiffness: 140,
  });

  // Refined physical skew & tilt that responds cleanly to scroll without wild distortion
  const skewX = useTransform(smoothVelocity, [-1800, 1800], [-10, 10]);
  const rotateZ = useTransform(smoothVelocity, [-1800, 1800], [-2.5, 2.5]);

  // Exact seamless loop across 2 equal-width padded halves (50% === 1 exact copy including gap)
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  const directionRef = useRef(1);
  const boostRef = useRef(velocityBoost);
  useEffect(() => {
    boostRef.current = velocityBoost;
  }, [velocityBoost]);

  useAnimationFrame((_t, rawDelta) => {
    if (paused || prefersReducedMotion) return;
    const delta = Math.min(rawDelta, 64);

    const sv = smoothVelocity.get();
    if (sv < -40) directionRef.current = -1;
    else if (sv > 40) directionRef.current = 1;

    const scrollSpeed = Math.min(4.5, Math.abs(sv) / 380);
    const manualBoost = boostRef.current;
    const effectiveSpeed = Math.max(
      -5,
      Math.min(5, directionRef.current * (1 + scrollSpeed) + manualBoost)
    );

    const moveBy = baseVelocity * effectiveSpeed * (delta / 16.67);
    baseX.set(baseX.get() + moveBy);
  });

  const renderGroup = (groupKey: string) => {
    if (items && items.length > 0) {
      return items.map((item: any, i: number) => {
        if (renderItem) {
          return renderItem(item, i, skewX, rotateZ);
        }
        return (
          <GlowingCard
            key={`${groupKey}-${item?.name || i}-${i}`}
            item={item}
            skewX={skewX}
            rotateZ={rotateZ}
            color={color}
            shape={shape}
            spacing={spacing}
          />
        );
      });
    }

    return (
      <motion.div
        style={{ skewX: prefersReducedMotion ? 0 : skewX, rotateZ: prefersReducedMotion ? 0 : rotateZ }}
        className="flex shrink-0 items-stretch gap-5"
      >
        {children}
      </motion.div>
    );
  };

  if (!renderItem && !children) return null;

  return (
    <div className={cn("relative flex w-full overflow-hidden py-3", className)}>
      {/* Subtle theme-aware edge masks */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-12 sm:w-24 z-20 pointer-events-none"
        style={{
          background: "linear-gradient(to right, hsl(var(--background)), transparent)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-12 sm:w-24 z-20 pointer-events-none"
        style={{
          background: "linear-gradient(to left, hsl(var(--background)), transparent)",
        }}
      />

      {/* Two identical pr-5 groups so wrap(-50, 0) lands on an exact pixel seam */}
      <motion.div className="flex shrink-0 w-max will-change-transform" style={{ x }}>
        <div className="flex shrink-0 items-stretch gap-5 pr-5">{renderGroup("g1")}</div>
        <div className="flex shrink-0 items-stretch gap-5 pr-5" aria-hidden="true">
          {renderGroup("g2")}
        </div>
      </motion.div>
    </div>
  );
};

export const GlowingCard = ({
  item,
  skewX,
  rotateZ,
  color = "default",
  shape = "default",
  spacing = "default",
}: {
  item: any;
  skewX?: any;
  rotateZ?: any;
  color?: MarqueeTrackColor;
  shape?: MarqueeTrackShape;
  spacing?: MarqueeTrackSpacing;
}) => {
  const gradId = useId().replace(/:/g, "-");
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [isHovered, setIsHovered] = useState(false);

  const activeTheme = ACCENT_HEX[color] || ACCENT_HEX.default;
  const radiusPx = SHAPE_RADIUS_PX[shape] ?? SHAPE_RADIUS_PX.default;
  const size = SPACING_CONFIG[spacing] ?? SPACING_CONFIG.default;
  const impact = Number(item.impact || item.score || 0);
  const glowBackground = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, ${activeTheme.tint}, transparent 65%)`;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const { left, top } = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  }

  return (
    <motion.div
      style={{
        skewX,
        rotateZ,
        width: size.width,
        borderRadius: radiusPx,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: isHovered ? activeTheme.stop1 : activeTheme.border,
        backgroundColor: "hsl(var(--card))",
      }}
      className="relative flex flex-col overflow-hidden shrink-0 transition-colors"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Pointer-tracking surface tint (visible in both light and dark modes) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          borderRadius: radiusPx,
          opacity: isHovered ? 1 : 0,
          background: glowBackground,
        }}
      />

      <div
        className="relative z-10 flex flex-col h-full justify-between"
        style={{ padding: size.padding }}
      >
        <div className="flex justify-between items-start gap-3 mb-4">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate">
              {item.name || item.title}
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {item.purpose || item.subtitle}
            </span>
          </div>

          {impact > 0 && (
            <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                <defs>
                  <linearGradient id={`vm-grad-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={activeTheme.stop1} />
                    <stop offset="100%" stopColor={activeTheme.stop2} />
                  </linearGradient>
                </defs>
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="hsl(var(--border))"
                  strokeWidth="2.8"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={`url(#vm-grad-${gradId})`}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.min(100, impact)}, 100`}
                />
              </svg>
              <span className="absolute font-mono text-[10px] font-semibold tabular-nums text-foreground">
                {impact}
              </span>
            </div>
          )}
        </div>

        <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed line-clamp-3">
          {item.description}
        </p>

        <div
          className="mt-5 w-full h-1 rounded-full overflow-hidden"
          style={{ backgroundColor: "hsl(var(--muted))" }}
        >
          <motion.div
            className="h-full origin-left"
            initial={false}
            animate={{ scaleX: isHovered ? 1 : 0.18 }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            style={{
              background: `linear-gradient(90deg, ${activeTheme.stop1}, ${activeTheme.stop2})`,
            }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default MarqueeTrack;
