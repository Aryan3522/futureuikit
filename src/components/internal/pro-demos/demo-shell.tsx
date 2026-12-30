"use client";

import React, { createContext, useContext, useState } from "react";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import { cn } from "@/lib/utils";

export interface DemoPreset {
  color?: DemoColor;
  variant?: DemoVariant;
  theme?: DemoTheme;
  shape?: DemoShape;
  spacing?: DemoSpacing;
  layout?: string;
}

const DemoPresetContext = createContext<DemoPreset | null>(null);

export function useDemoPreset(): DemoPreset | null {
  return useContext(DemoPresetContext);
}

export function ProDemoPresetProvider({
  preset,
  children,
}: {
  preset: DemoPreset;
  children: React.ReactNode;
}) {
  return (
    <DemoPresetContext.Provider value={preset}>
      {children}
    </DemoPresetContext.Provider>
  );
}

export type DemoColor =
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
export type DemoVariant = "solid" | "outline" | "ghost" | "link";
export type DemoTheme = "default" | "modern" | "clean" | "futuristic" | "brutal" | "halftone";
export type DemoShape = "default" | "square" | "rounded" | "sharp";
export type DemoSpacing = "default" | "2x" | "4x" | "6x" | "8x";

export const DEMO_VARIANTS: readonly DemoVariant[] = ["solid", "outline", "ghost", "link"];
export const DEMO_THEMES: readonly DemoTheme[] = ["default", "modern", "clean", "futuristic", "brutal", "halftone"];
export const DEMO_SHAPES: readonly DemoShape[] = ["default", "square", "rounded", "sharp"];
export const DEMO_SPACINGS: readonly DemoSpacing[] = ["default", "2x", "4x", "6x", "8x"];

export interface DemoColorStyle {
  text: string;
  bgSolid: string;
  bgSoft: string;
  border: string;
  dot: string;
  hex: string;
}

export const DEMO_COLOR_STYLES: Record<DemoColor, DemoColorStyle> = {
  default: {
    text: "text-foreground",
    bgSolid: "bg-foreground text-background",
    bgSoft: "bg-muted text-foreground",
    border: "border-foreground/30",
    dot: "bg-foreground",
    hex: "#6366f1",
  },
  blue: {
    text: "text-blue-600 dark:text-blue-400",
    bgSolid: "bg-blue-600 text-white",
    bgSoft: "bg-blue-500/12 text-blue-700 dark:text-blue-300",
    border: "border-blue-500/40",
    dot: "bg-blue-600 dark:bg-blue-400",
    hex: "#2563eb",
  },
  emerald: {
    text: "text-emerald-600 dark:text-emerald-400",
    bgSolid: "bg-emerald-500 text-white",
    bgSoft: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-500/40",
    dot: "bg-emerald-500 dark:bg-emerald-400",
    hex: "#10b981",
  },
  rose: {
    text: "text-rose-600 dark:text-rose-400",
    bgSolid: "bg-rose-500 text-white",
    bgSoft: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
    border: "border-rose-500/40",
    dot: "bg-rose-500 dark:bg-rose-400",
    hex: "#f43f5e",
  },
  amber: {
    text: "text-amber-600 dark:text-amber-400",
    bgSolid: "bg-amber-500 text-zinc-950",
    bgSoft: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
    border: "border-amber-500/40",
    dot: "bg-amber-500 dark:bg-amber-400",
    hex: "#f59e0b",
  },
  violet: {
    text: "text-violet-600 dark:text-violet-400",
    bgSolid: "bg-violet-600 text-white",
    bgSoft: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
    border: "border-violet-500/40",
    dot: "bg-violet-600 dark:bg-violet-400",
    hex: "#7c3aed",
  },
  indigo: {
    text: "text-indigo-600 dark:text-indigo-400",
    bgSolid: "bg-indigo-600 text-white",
    bgSoft: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
    border: "border-indigo-500/40",
    dot: "bg-indigo-600 dark:bg-indigo-400",
    hex: "#4f46e5",
  },
  sky: {
    text: "text-sky-600 dark:text-sky-400",
    bgSolid: "bg-sky-500 text-white",
    bgSoft: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
    border: "border-sky-500/40",
    dot: "bg-sky-500 dark:bg-sky-400",
    hex: "#0ea5e9",
  },
  slate: {
    text: "text-slate-600 dark:text-slate-400",
    bgSolid: "bg-slate-600 text-white",
    bgSoft: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
    border: "border-slate-500/40",
    dot: "bg-slate-600 dark:bg-slate-400",
    hex: "#475569",
  },
  orange: {
    text: "text-orange-600 dark:text-orange-400",
    bgSolid: "bg-orange-500 text-white",
    bgSoft: "bg-orange-500/12 text-orange-700 dark:text-orange-300",
    border: "border-orange-500/40",
    dot: "bg-orange-500 dark:bg-orange-400",
    hex: "#f97316",
  },
};

export const DEMO_SHAPE_CLASS: Record<DemoShape, string> = {
  default: "rounded-xl",
  square: "rounded-none",
  rounded: "rounded-2xl",
  sharp: "rounded-[2px]",
};

export const DEMO_SPACING_CLASS: Record<DemoSpacing, string> = {
  default: "p-4",
  "2x": "p-2",
  "4x": "p-4",
  "6x": "p-6",
  "8x": "p-8",
};

export function getDemoSurfaceClass({
  variant,
  color,
  theme,
  shape,
  spacing,
}: {
  variant: DemoVariant;
  color: DemoColor;
  theme: DemoTheme;
  shape: DemoShape;
  spacing: DemoSpacing;
}) {
  const c = DEMO_COLOR_STYLES[color];
  return cn(
    "transition-colors",
    DEMO_SHAPE_CLASS[shape],
    DEMO_SPACING_CLASS[spacing],
    variant === "solid"
      ? cn("bg-card border", color === "default" ? "border-border" : c.border)
      : variant === "outline"
      ? cn("bg-transparent border-2", color === "default" ? "border-border" : c.border)
      : variant === "ghost"
      ? "bg-muted/20 border border-transparent"
      : "bg-transparent border-0 border-b border-border rounded-none",
    theme === "modern" && "bg-background/70 backdrop-blur-md border border-border/70",
    theme === "clean" && "bg-background border border-border/60",
    theme === "futuristic" && cn("bg-background border border-dashed", c.border),
    theme === "brutal" && "bg-background border-4 border-foreground",
    theme === "halftone" && "bg-background border border-border"
  );
}

export function getHalftoneStyle(theme: DemoTheme): React.CSSProperties | undefined {
  if (theme !== "halftone") return undefined;
  return {
    backgroundImage:
      "radial-gradient(hsl(var(--foreground) / 0.12) 1px, transparent 1px)",
    backgroundSize: "14px 14px",
  };
}

function ControlRow<T extends string>({
  label,
  options,
  value,
  onChange,
  uppercase = false,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  uppercase?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
      <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
        {label}
      </span>
      <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={cn(
              "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
              uppercase ? "uppercase" : "capitalize",
              value === opt
                ? "bg-background text-foreground ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export interface DemoRenderProps {
  variant: DemoVariant;
  color: DemoColor;
  theme: DemoTheme;
  shape: DemoShape;
  spacing: DemoSpacing;
  layout: string;
  colorStyle: DemoColorStyle;
  surfaceClass: string;
  halftoneStyle: React.CSSProperties | undefined;
  shapeClass: string;
}

export function ProDemoShell({
  title,
  layouts = ["default", "compact", "wide"],
  defaultColor = "default",
  defaultTheme = "default",
  defaultVariant = "solid",
  defaultLayout = "default",
  children,
}: {
  title: string;
  layouts?: readonly string[];
  defaultColor?: DemoColor;
  defaultTheme?: DemoTheme;
  defaultVariant?: DemoVariant;
  defaultLayout?: string;
  children: (props: DemoRenderProps) => React.ReactNode;
}) {
  const preset = useContext(DemoPresetContext);
  const [layout, setLayout] = useState<string>(preset?.layout ?? defaultLayout);
  const [variant, setVariant] = useState<DemoVariant>(preset?.variant ?? defaultVariant);
  const [theme, setTheme] = useState<DemoTheme>(preset?.theme ?? defaultTheme);
  const [color, setColor] = useState<DemoColor>(preset?.color ?? defaultColor);
  const [shape, setShape] = useState<DemoShape>(preset?.shape ?? "default");
  const [spacing, setSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");

  const surfaceClass = getDemoSurfaceClass({ variant, color, theme, shape, spacing });
  const halftoneStyle = getHalftoneStyle(theme);

  return (
    <PreviewContainer
      title={title}
      variants={layouts}
      activeVariant={layout}
      onVariantChange={setLayout}
      colors={DEFAULT_COLORS}
      activeColor={color}
      onColorChange={(next) => setColor(next as DemoColor)}
      extraControls={
        <>
          <ControlRow label="Style Variant" options={DEMO_VARIANTS} value={variant} onChange={setVariant} />
          <ControlRow label="UI Theme" options={DEMO_THEMES} value={theme} onChange={setTheme} />
          <ControlRow label="Shape" options={DEMO_SHAPES} value={shape} onChange={setShape} />
          <ControlRow label="Spacing" options={DEMO_SPACINGS} value={spacing} onChange={setSpacing} uppercase />
        </>
      }
    >
      {children({
        variant,
        color,
        theme,
        shape,
        spacing,
        layout,
        colorStyle: DEMO_COLOR_STYLES[color],
        surfaceClass,
        halftoneStyle,
        shapeClass: DEMO_SHAPE_CLASS[shape],
      })}
    </PreviewContainer>
  );
}
