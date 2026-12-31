/**
 * @registry-slug icon-wave
 * @registry-name Icon Wave
 * @registry-description An animated orbital wave of icons that smoothly pauses while hovered.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-dependency lucide-react
 */
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Code2,
  Cpu,
  Gauge,
  Globe,
  Layers,
  Pause,
  Play,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type IconWaveVariant = "solid" | "outline" | "ghost" | "link";
export type IconWaveColor =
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
export type IconWaveTheme =
  | "default"
  | "modern"
  | "clean"
  | "futuristic"
  | "brutal"
  | "halftone";
export type IconWaveShape = "default" | "square" | "rounded" | "sharp";
export type IconWaveSpacing = "default" | "2x" | "4x" | "6x" | "8x";

export interface IconWaveItem {
  label: string;
  icon: React.ReactNode;
}

export interface IconWaveProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  items?: IconWaveItem[];
  variant?: IconWaveVariant;
  color?: IconWaveColor;
  theme?: IconWaveTheme;
  shape?: IconWaveShape;
  spacing?: IconWaveSpacing;
  speed?: number;
  pauseOnHover?: boolean;
  showControls?: boolean;
}

const DEFAULT_ITEMS: IconWaveItem[] = [
  { label: "Code", icon: <Code2 className="h-5 w-5" /> },
  { label: "CPU", icon: <Cpu className="h-5 w-5" /> },
  { label: "Globe", icon: <Globe className="h-5 w-5" /> },
  { label: "Layers", icon: <Layers className="h-5 w-5" /> },
  { label: "Sparkles", icon: <Sparkles className="h-5 w-5" /> },
  { label: "Terminal", icon: <Terminal className="h-5 w-5" /> },
  { label: "Zap", icon: <Zap className="h-5 w-5" /> },
  { label: "Gauge", icon: <Gauge className="h-5 w-5" /> },
];

const colorThemeMap: Record<
  IconWaveColor,
  { text: string; bgSoft: string; border: string }
> = {
  default: {
    text: "text-foreground",
    bgSoft: "bg-muted text-foreground",
    border: "border-border",
  },
  blue: {
    text: "text-blue-600 dark:text-blue-400",
    bgSoft: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
    border: "border-blue-500/40",
  },
  emerald: {
    text: "text-emerald-600 dark:text-emerald-400",
    bgSoft: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/40",
  },
  rose: {
    text: "text-rose-600 dark:text-rose-400",
    bgSoft: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
    border: "border-rose-500/40",
  },
  amber: {
    text: "text-amber-600 dark:text-amber-400",
    bgSoft: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    border: "border-amber-500/40",
  },
  violet: {
    text: "text-violet-600 dark:text-violet-400",
    bgSoft: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    border: "border-violet-500/40",
  },
  indigo: {
    text: "text-indigo-600 dark:text-indigo-400",
    bgSoft: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
    border: "border-indigo-500/40",
  },
  sky: {
    text: "text-sky-600 dark:text-sky-400",
    bgSoft: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
    border: "border-sky-500/40",
  },
  slate: {
    text: "text-slate-600 dark:text-slate-400",
    bgSoft: "bg-slate-500/15 text-slate-600 dark:text-slate-400",
    border: "border-slate-500/40",
  },
  orange: {
    text: "text-orange-600 dark:text-orange-400",
    bgSoft: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
    border: "border-orange-500/40",
  },
};

const shapeMap: Record<IconWaveShape, string> = {
  default: "rounded-xl",
  square: "rounded-none",
  rounded: "rounded-full",
  sharp: "rounded-[2px]",
};

const spacingMap: Record<IconWaveSpacing, { rx: number; ry: number; h: string }> = {
  default: { rx: 108, ry: 68, h: "h-[230px]" },
  "2x": { rx: 82, ry: 50, h: "h-[190px]" },
  "4x": { rx: 108, ry: 68, h: "h-[230px]" },
  "6x": { rx: 132, ry: 80, h: "h-[260px]" },
  "8x": { rx: 156, ry: 92, h: "h-[290px]" },
};

export const IconWave = React.forwardRef<HTMLDivElement, IconWaveProps>(
  (
    {
      items = DEFAULT_ITEMS,
      variant = "solid",
      color = "default",
      theme = "default",
      shape = "default",
      spacing = "default",
      speed = 0.58,
      pauseOnHover = true,
      showControls = false,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const [angle, setAngle] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
    const hoveredRef = useRef(false);
    const activeColor = colorThemeMap[color];
    const layout = spacingMap[spacing];
    const effectivePaused = paused || (pauseOnHover && hoveredLabel !== null);

    useEffect(() => {
      if (effectivePaused) return;
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      let raf = 0;
      let last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!hoveredRef.current || !pauseOnHover) {
          setAngle((a) => a + dt * speed);
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [effectivePaused, pauseOnHover, speed]);

    const tileClass = cn(
      "absolute left-1/2 top-1/2 -ml-6 -mt-6 flex h-12 w-12 items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      shapeMap[shape],
      variant === "solid" && cn(activeColor.bgSoft, "border", activeColor.border),
      variant === "outline" && cn("bg-background border-2", activeColor.border, activeColor.text),
      variant === "ghost" && cn("bg-transparent border border-transparent hover:bg-muted", activeColor.text),
      variant === "link" && cn("bg-transparent border-b border-current rounded-none", activeColor.text),
      theme === "modern" && "bg-background/80 backdrop-blur-md border border-border/70",
      theme === "clean" && "bg-background border border-border/60",
      theme === "futuristic" && cn("bg-background border border-dashed", activeColor.border),
      theme === "brutal" && "bg-background border-4 border-foreground",
      theme === "halftone" && "bg-background border border-border"
    );

    const halftoneStyle =
      theme === "halftone"
        ? {
            backgroundImage:
              "radial-gradient(hsl(var(--foreground) / 0.14) 1px, transparent 1px)",
            backgroundSize: "10px 10px",
          }
        : undefined;

    return (
      <div
        ref={ref}
        className={cn("relative mx-auto flex w-full flex-col items-center gap-3", className)}
        style={style}
        {...props}
      >
        <div
          className={cn("relative w-full max-w-[380px] select-none", layout.h)}
          onMouseLeave={() => {
            hoveredRef.current = false;
            setHoveredLabel(null);
          }}
        >
          {items.map((item, i) => {
            const theta = angle + (i / Math.max(1, items.length)) * Math.PI * 2;
            const phi = Math.sin(theta * 0.7 + i) * 0.85;
            // Keep initial CSS transforms stable across server and browser math engines.
            const x = Number((Math.sin(theta) * layout.rx).toFixed(3));
            const y = Number((Math.sin(phi) * layout.ry).toFixed(3));
            const z = Math.cos(theta);
            const scale = Number((0.74 + (z + 1) * 0.22).toFixed(4));
            const isHovered = hoveredLabel === item.label;

            return (
              <button
                key={item.label}
                type="button"
                aria-label={item.label}
                title={item.label}
                onMouseEnter={() => {
                  hoveredRef.current = true;
                  setHoveredLabel(item.label);
                }}
                onMouseLeave={() => {
                  hoveredRef.current = false;
                  setHoveredLabel(null);
                }}
                onFocus={() => {
                  hoveredRef.current = true;
                  setHoveredLabel(item.label);
                }}
                onBlur={() => {
                  hoveredRef.current = false;
                  setHoveredLabel(null);
                }}
                style={{
                  transform: `translate(${x}px, ${y}px) scale(${isHovered ? 1.18 : scale})`,
                  opacity: isHovered ? 1 : Number((0.48 + (z + 1) * 0.26).toFixed(4)),
                  zIndex: isHovered ? 50 : Math.round((z + 1) * 10),
                  ...halftoneStyle,
                }}
                className={cn(tileClass, isHovered && "ring-2 ring-primary")}
              >
                {item.icon}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 min-h-7">
          {showControls && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-background px-3 font-mono text-[11px] text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              {paused ? "Resume wave" : "Pause wave"}
            </button>
          )}
          <span className="font-mono text-[11px] text-muted-foreground">
            {hoveredLabel
              ? `Paused on ${hoveredLabel}`
              : paused
              ? "Paused"
              : "Hover an icon to pause"}
          </span>
        </div>
      </div>
    );
  }
);

IconWave.displayName = "IconWave";

export default IconWave;
