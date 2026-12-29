"use client";

import React, { useState } from "react";
import { componentsList } from "@/data/component-library-data";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import { ComponentCardPreview } from "./component-card-preview";
import { cn } from "@/lib/utils";

type PublicColor =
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
type PublicLayout = "default" | "compact" | "wide" | "framed";
type PublicVariant = "solid" | "outline" | "ghost" | "link";
type PublicTheme = "default" | "modern" | "clean" | "futuristic" | "brutal" | "halftone";
type PublicShape = "default" | "square" | "rounded" | "sharp";
type PublicSpacing = "default" | "2x" | "4x" | "6x" | "8x";

const LAYOUTS: readonly PublicLayout[] = ["default", "compact", "wide", "framed"];
const VARIANTS: readonly PublicVariant[] = ["solid", "outline", "ghost", "link"];
const THEMES: readonly PublicTheme[] = ["default", "modern", "clean", "futuristic", "brutal", "halftone"];
const SHAPES: readonly PublicShape[] = ["default", "square", "rounded", "sharp"];
const SPACINGS: readonly PublicSpacing[] = ["default", "2x", "4x", "6x", "8x"];

const ACCENT_BORDER: Record<PublicColor, string> = {
  default: "border-foreground/30",
  blue: "border-blue-500/50",
  emerald: "border-emerald-500/50",
  rose: "border-rose-500/50",
  amber: "border-amber-500/50",
  violet: "border-violet-500/50",
  indigo: "border-indigo-500/50",
  sky: "border-sky-500/50",
  slate: "border-slate-500/50",
  orange: "border-orange-500/50",
};

const ACCENT_BG: Record<PublicColor, string> = {
  default: "bg-muted/20",
  blue: "bg-blue-500/[0.06]",
  emerald: "bg-emerald-500/[0.06]",
  rose: "bg-rose-500/[0.06]",
  amber: "bg-amber-500/[0.07]",
  violet: "bg-violet-500/[0.06]",
  indigo: "bg-indigo-500/[0.06]",
  sky: "bg-sky-500/[0.06]",
  slate: "bg-slate-500/[0.07]",
  orange: "bg-orange-500/[0.06]",
};

const ACCENT_DOT: Record<PublicColor, string> = {
  default: "bg-foreground",
  blue: "bg-blue-600 dark:bg-blue-400",
  emerald: "bg-emerald-500 dark:bg-emerald-400",
  rose: "bg-rose-500 dark:bg-rose-400",
  amber: "bg-amber-500 dark:bg-amber-400",
  violet: "bg-violet-600 dark:bg-violet-400",
  indigo: "bg-indigo-600 dark:bg-indigo-400",
  sky: "bg-sky-500 dark:bg-sky-400",
  slate: "bg-slate-600 dark:bg-slate-400",
  orange: "bg-orange-500 dark:bg-orange-400",
};

const SHAPE_MAP: Record<PublicShape, string> = {
  default: "rounded-xl",
  square: "rounded-none",
  rounded: "rounded-2xl",
  sharp: "rounded-[2px]",
};

const SPACING_MAP: Record<PublicSpacing, string> = {
  default: "p-3",
  "2x": "p-1.5",
  "4x": "p-4",
  "6x": "p-6",
  "8x": "p-8",
};

function StyleRow<T extends string>({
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

// Only public media and independently authored micro demos belong in the preview graph.
export function PublicPremiumPreview({ slug }: { slug: string }) {
  const item = componentsList.find((component) => component.slug === slug);
  const [layout, setLayout] = useState<PublicLayout>("default");
  const [variant, setVariant] = useState<PublicVariant>("solid");
  const [theme, setTheme] = useState<PublicTheme>("default");
  const [color, setColor] = useState<PublicColor>("default");
  const [shape, setShape] = useState<PublicShape>("default");
  const [spacing, setSpacing] = useState<PublicSpacing>("default");

  if (!item) return null;

  const extraControls = (
    <>
      <StyleRow label="Style Variant" options={VARIANTS} value={variant} onChange={setVariant} />
      <StyleRow label="UI Theme" options={THEMES} value={theme} onChange={setTheme} />
      <StyleRow label="Shape" options={SHAPES} value={shape} onChange={setShape} />
      <StyleRow label="Spacing" options={SPACINGS} value={spacing} onChange={setSpacing} uppercase />
    </>
  );

  const halftoneStyle =
    theme === "halftone"
      ? {
          backgroundImage:
            "radial-gradient(hsl(var(--foreground) / 0.14) 1px, transparent 1px)",
          backgroundSize: "12px 12px",
        }
      : undefined;

  const frameClass = cn(
    "flex flex-col justify-center overflow-hidden mx-auto transition-all",
    SHAPE_MAP[shape],
    SPACING_MAP[spacing],
    layout === "compact"
      ? "w-full max-w-md min-h-[240px]"
      : layout === "wide"
        ? "w-full min-h-[340px]"
        : layout === "framed"
          ? "w-full max-w-2xl min-h-[300px] border-2"
          : "w-full max-w-3xl min-h-[320px]",
    variant === "solid"
      ? cn(ACCENT_BG[color], "border", ACCENT_BORDER[color])
      : variant === "outline"
        ? cn("bg-transparent border-2", ACCENT_BORDER[color])
        : variant === "ghost"
          ? "bg-muted/15 border border-transparent"
          : "bg-transparent border-0 border-b border-border rounded-none",
    theme === "modern" && "backdrop-blur-md bg-background/60 border border-border/70",
    theme === "clean" && "bg-background border border-border/70",
    theme === "futuristic" && cn("bg-background/95 border border-dashed", ACCENT_BORDER[color]),
    theme === "brutal" && "bg-background border-4 border-foreground",
    theme === "halftone" && "bg-background border border-border/80"
  );

  return (
    <PreviewContainer
      title={item.title}
      variants={LAYOUTS}
      activeVariant={layout}
      onVariantChange={(next) => setLayout(next as PublicLayout)}
      colors={DEFAULT_COLORS}
      activeColor={color}
      onColorChange={(next) => setColor(next as PublicColor)}
      extraControls={extraControls}
    >
      <figure className={frameClass} style={halftoneStyle}>
        <ComponentCardPreview
          item={item}
          className={cn(
            "flex-1 overflow-hidden",
            SHAPE_MAP[shape],
            layout === "compact" ? "min-h-[200px]" : "min-h-[280px]"
          )}
        />
        <figcaption
          className={cn(
            "mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-3 py-2.5 text-xs text-muted-foreground",
            variant === "link" && "underline underline-offset-4",
            theme === "futuristic" && "font-mono uppercase tracking-wider text-[10px]"
          )}
        >
          <span className="inline-flex items-center gap-2 font-medium text-foreground">
            <span className={cn("h-2 w-2 rounded-full shrink-0", ACCENT_DOT[color])} />
            <span>{item.title}</span>
          </span>
          <span className="font-mono text-[11px]">
            {item.previewVideo ? "Video preview" : "Public showcase"} · {variant} / {theme} / {color}
          </span>
        </figcaption>
      </figure>
    </PreviewContainer>
  );
}
