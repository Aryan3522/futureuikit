"use client";

import React from "react";
import { DotBackground } from "@/components/ui/dot-background";
import { Particles } from "@/components/ui/particles";
import { PerspectiveGrid } from "@/components/ui/perspective-grid";
import { PointCursor } from "@/components/ui/PointCursor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PreviewContainer, DEFAULT_COLORS } from "../preview-engine/PreviewContainer";

export const DotBackgroundPreview: React.FC = () => {
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewSize, setPreviewSize] = React.useState<any>("default");
  const [previewTheme, setPreviewTheme] = React.useState<any>("default");

  const pillClass = (active: boolean) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer",
      active
        ? "bg-background text-foreground ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  return (
    <PreviewContainer
      title="Dot Background"
      description="A clean, dot-matrix style background component with crisp themes and responsive sizing."
      contentClassName="p-0 overflow-hidden items-stretch justify-stretch"
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={setPreviewColor}
      extraControls={
        <div className="flex flex-col gap-5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Theme</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {(["default", "modern", "clean"] as const).map((t) => (
                <button key={t} type="button" onClick={() => setPreviewTheme(t)} className={pillClass(previewTheme === t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {(["default", "sm", "md", "lg", "xl"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setPreviewSize(s)} className={pillClass(previewSize === s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full h-[360px] sm:h-[420px] flex flex-col relative overflow-hidden">
        <DotBackground color={previewColor} size={previewSize} theme={previewTheme} className="w-full h-full flex-1">
          <div className="flex flex-col items-center justify-center gap-2.5 w-full h-full p-8 text-center">
            <span className="inline-flex items-center rounded-full border border-border bg-background/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {previewTheme} · {previewSize}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Dotted Matrix Grid
            </h3>
          </div>
        </DotBackground>
      </div>
    </PreviewContainer>
  );
};

export const ParticlesPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
  return (
    <PreviewContainer 
      title="Particles" 
      description="A dynamic particle system for beautiful backgrounds." 
      contentClassName="bg-slate-950 dark:bg-background p-0 border-none" 
      colors={DEFAULT_COLORS} 
      activeColor={previewColor} 
      onColorChange={setPreviewColor} 
    >
      <div className="w-full h-full relative overflow-hidden min-h-100">
        <Particles quantity={150} color={previewColor} />
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <h3 className="text-2xl font-bold text-white dark:text-foreground italic tracking-tighter uppercase">
            Dynamic Particle System
          </h3>
        </div>
      </div>
    </PreviewContainer>
  );
};

export const PerspectiveGridPreview: React.FC = () => {
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
  const [previewSize, setPreviewSize] = React.useState<any>("sm");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active
        ? "bg-background text-foreground ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  return (
    <PreviewContainer
      title="Perspective Grid"
      description="A 3D perspective grid horizon background with crisp light and dark mode themes."
      variantLabel="Style Variant"
      contentClassName="p-0 overflow-hidden items-stretch justify-stretch"
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={setPreviewColor}
      variants={["solid", "outline", "ghost", "neon", "retro"]}
      activeVariant={previewVariant}
      onVariantChange={setPreviewVariant}
      extraControls={
        <div className="flex flex-col gap-5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {(["sm", "md", "lg"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setPreviewSize(s)} className={pillClass(previewSize === s, true)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {(["default", "2x", "4x", "6x", "8x"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setPreviewSpacing(s)} className={pillClass(previewSpacing === s, true)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full h-[360px] sm:h-[440px] relative overflow-hidden">
        <PerspectiveGrid
          color={previewColor}
          variant={previewVariant}
          size={previewSize}
          spacing={previewSpacing}
          className="w-full h-full"
        />
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5 p-6 text-center pointer-events-none">
          <span className="inline-flex items-center rounded-full border border-border bg-background/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {previewVariant} · {previewSize} · {previewSpacing}
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Perspective Horizon
          </h3>
        </div>
      </div>
    </PreviewContainer>
  );
};

export const PointCursorPreview: React.FC = () => {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("default");
  return (
    <PreviewContainer title="Point Cursor" description="A custom interactive cursor." colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor} variants={["default", "stretch", "snappy", "fluid"]} activeVariant={previewVariant} onVariantChange={setPreviewVariant}>
      <PointCursor color={previewColor} variant={previewVariant} className="rounded-xl overflow-hidden border border-border bg-muted/10 w-full h-full">
        <div className="flex flex-col items-center justify-center w-full h-full min-h-75 sm:min-h-100 p-8 text-center space-y-8 relative overflow-hidden">
          {/* Decorative background to make it feel like a "playground" */}
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <DotBackground dotColor="currentColor" gap={20} />
          </div>

          <div className="space-y-3 relative z-10">
            <Badge variant="secondary" className="mb-2">
              Isolated Custom Cursor
            </Badge>
            <h3 className="text-2xl font-bold tracking-tight">
              Interactive Playground
            </h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              The custom cursor is only active inside this box. Hover over the
              elements to test the{" "}
              <span className="text-primary font-bold italic">Dot-to-Ring</span>{" "}
              transformation.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 justify-center relative z-10">
            <Button className="rounded-full px-8" color={previewColor} variant="solid">
              Hover Me
            </Button>
            <Button
              variant="outline"
              className="rounded-full px-8 bg-background/50 backdrop-blur-sm" color={previewColor}
            >
              Try This One
            </Button>
            <a
              href="#"
              className="text-primary font-medium underline underline-offset-4 hover:text-primary/80 transition-colors py-2 px-4"
              onClick={(e) => e.preventDefault()}
            >
              Interactive Link
            </a>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md relative z-10 mx-auto">
            <div className="p-4 rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm clickable">
              <span className="text-[10px] uppercase tracking-widest font-bold opacity-50">
                Custom Box
              </span>
              <p className="text-xs mt-1">Has &apos;clickable&apos; class</p>
            </div>
            <div className="p-4 rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm">
              <span className="text-[10px] uppercase tracking-widest font-bold opacity-50">
                Standard Box
              </span>
              <p className="text-xs mt-1">Normal behavior</p>
            </div>
          </div>
        </div>
      </PointCursor>
    </PreviewContainer>
  );
};
