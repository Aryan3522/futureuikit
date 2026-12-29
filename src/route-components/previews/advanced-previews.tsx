"use client";

import { PublicPremiumPreview } from "@/components/internal/public-premium-preview";
import { KanbanDemo } from "@/components/internal/kanban-demo";

import React, { useState, useRef } from "react";

import { CursorGlowButton } from "@/components/ui/cursor-glow-button";
import { ScrollTextReveal } from "@/components/ui/scroll-text-reveal";
import { SlideUpReveal, type SlideUpRevealVariant, type SlideUpRevealShape } from "@/components/ui/slide-up-reveal";
import { PreviewContainer, DEFAULT_COLORS } from "../preview-engine/PreviewContainer";
import { cn } from "@/lib/utils";

import { ArrowRight, Star } from "lucide-react";

export const KanbanPreview: React.FC = KanbanDemo;

const WORKFLOW_DEMO_NODES = [
  {
    id: "1",
    type: "trigger",
    position: { x: 40, y: 120 },
    data: { label: "Webhook Trigger", description: "POST /events/order" },
  },
  {
    id: "2",
    type: "agent",
    position: { x: 340, y: 120 },
    data: { label: "AI Processor", description: "Classify & enrich payload" },
  },
  {
    id: "3",
    type: "condition",
    position: { x: 640, y: 40 },
    data: { label: "Priority Check", description: "Route urgent requests" },
  },
  {
    id: "4",
    type: "action",
    position: { x: 640, y: 200 },
    data: { label: "Send Email", description: "Notify customer receipt" },
  },
];

const WORKFLOW_DEMO_EDGES = [
  { id: "e1-2", source: "1", target: "2", animated: true, lineStyle: "solid" as const },
  { id: "e2-3", source: "2", target: "3", animated: true, lineStyle: "solid" as const },
  { id: "e2-4", source: "2", target: "4", animated: true, lineStyle: "solid" as const },
];

export const WorkflowPreview: React.FC = () => <PublicPremiumPreview slug="workflow-builder" />;

export const RichTextEditorPreview: React.FC = () => <PublicPremiumPreview slug="rich-text-editor" />;

export const AIChatPreview: React.FC = () => <PublicPremiumPreview slug="ai-chat" />;

const AUTOMOTIVE_SLIDES = [
  {
    id: 1,
    title: "THE VISION",
    description: "A masterclass in automotive engineering.",
    annotations: [],
  },
  {
    id: 2,
    title: "",
    description: "",
    annotations: [
      { id: "dash-1", position: [0.17, 0.75, 0.65] as [number, number, number], label: "M-Sport Steering Handle" },
      { id: "dash-2", position: [-0.4, 0.95, 0.65] as [number, number, number], label: "14.9-inch Curved Screen" },
      { id: "dash-3", position: [-0.3, 0.65, 0.5] as [number, number, number], label: "Carbon Fiber Gear" },
      { id: "dash-4", position: [-0.9, 0.88, 0.65] as [number, number, number], label: "Carbon Trim Dashboard" },
    ],
  },
  {
    id: 3,
    title: "",
    description: "",
    annotations: [
      { id: "seat-1", position: [0.35, 0.65, -0.15] as [number, number, number], label: "Ergonomic Driver Seat" },
      { id: "seat-2", position: [-0.35, 0.65, -0.15] as [number, number, number], label: "Ventilated Passenger Seat" },
    ],
  },
  {
    id: 4,
    title: "Aerodynamic Perfection",
    description: "Aggressive rear stance featuring the signature LED Taillight Matrix, active aero spoiler, and performance-tuned sport exhaust.",
    annotations: [],
  },
];

export const AutomotiveCarouselPreview: React.FC = () => <PublicPremiumPreview slug="automotive-carousel" />;

export const ScifiHelmetPreview: React.FC = () => <PublicPremiumPreview slug="scifi-helmet" />;

export const BmwM4Preview: React.FC = () => <PublicPremiumPreview slug="bmw-m4" />;

export const BrowserWindowPreview: React.FC = () => <PublicPremiumPreview slug="browser-window" />;

export const TerminalPreview: React.FC = () => <PublicPremiumPreview slug="terminal" />;

export const CursorGlowButtonPreview: React.FC = () => {
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [previewVariant, setPreviewVariant] = React.useState<any>("primary");
  const [previewShape, setPreviewShape] = React.useState<any>("default");
  const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");
  const [previewLayout, setPreviewLayout] = React.useState<any>("none");
  const [isDisabled, setIsDisabled] = React.useState<boolean>(false);

  const extraControls = (
    <div className="flex flex-col gap-4 w-full mt-4 border-t border-border/50 pt-6">
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "square", "rounded", "sharp"] as const).map(s => (
            <button key={s} onClick={() => setPreviewShape(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
            <button key={s} onClick={() => setPreviewSpacing(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg uppercase transition-all duration-300 whitespace-nowrap", previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Layout & State</span>
        <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
          {(["none", "with-icon", "with-tail-icon", "icon", "cut-2", "cut-all"] as const).map(s => (
            <button key={s} onClick={() => setPreviewLayout(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewLayout === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>{s.replace(/-/g, " ")}</button>
          ))}
          <div className="w-px h-4 bg-border mx-2" />
          <button onClick={() => setIsDisabled(!isDisabled)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-300 whitespace-nowrap", isDisabled ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>Disabled</button>
        </div>
      </div>
    </div>
  );

  return (
    <PreviewContainer
      title="Cursor Glow Button"
      description="Buttons with a reactive glowing effect following the cursor, featuring seamless color mapping and multiple 3D layouts."
      variants={["primary", "ghost", "outline", "soft", "elevated", "gradient", "glass"]}
      activeVariant={previewVariant}
      onVariantChange={setPreviewVariant}
      isVirtualScreen={true} colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor}
      extraControls={extraControls}
    >
      <div className="w-full h-full flex flex-col items-center justify-center p-6 md:p-12 min-h-100">
        <div className="flex flex-col items-center justify-center w-full h-full min-h-75 p-6 md:p-12">
          <CursorGlowButton 
            variant={previewVariant as any} 
            color={previewColor} 
            shape={previewShape} 
            spacing={previewSpacing} 
            layout={previewLayout}
            icon={Star}
            tailIcon={ArrowRight}
            disabled={isDisabled}
          >
            Hover Me Now
          </CursorGlowButton>
          <p className="mt-8 text-xs font-medium text-muted-foreground uppercase tracking-widest">
            {isDisabled ? "Currently Disabled" : "Move your cursor"}
          </p>
        </div>
      </div>
    </PreviewContainer>
  );
};

export const ScrollTextRevealPreview: React.FC = () => {
  const scrollContainer = useRef<HTMLDivElement>(null);
  const [previewColor, setPreviewColor] = React.useState<any>("default");
  const [revealVariant, setRevealVariant] = React.useState<"character" | "word">("character");
  const [enableBlur, setEnableBlur] = React.useState(false);
  const [scrollPct, setScrollPct] = React.useState(0);

  const handleScroll = React.useCallback(() => {
    const el = scrollContainer.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setScrollPct(0);
      return;
    }
    setScrollPct(Math.round(Math.min(1, Math.max(0, el.scrollTop / max)) * 100));
  }, []);

  const jumpTo = (target: "top" | "bottom") => {
    const el = scrollContainer.current;
    if (!el) return;
    el.scrollTo({
      top: target === "bottom" ? el.scrollHeight : 0,
      behavior: "smooth",
    });
  };

  const pillClass = (active: boolean) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer",
      active
        ? "bg-background text-foreground ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  return (
    <PreviewContainer
      title="Scroll Text Reveal"
      description="Text that reveals character by character or word by word as you scroll."
      variantLabel="Reveal Mode"
      variants={["character", "word"]}
      activeVariant={revealVariant}
      onVariantChange={setRevealVariant}
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={setPreviewColor}
      contentClassName="p-0 overflow-hidden items-stretch justify-stretch"
      extraControls={
        <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
          <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
            Blur Effect
          </span>
          <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
            <button type="button" onClick={() => setEnableBlur(false)} className={pillClass(!enableBlur)}>
              Crisp (Fast)
            </button>
            <button type="button" onClick={() => setEnableBlur(true)} className={pillClass(enableBlur)}>
              Soft Blur
            </button>
          </div>
        </div>
      }
    >
      <div
        className="relative w-full bg-background overflow-hidden"
        style={{ height: 420 }}
      >
        <div
          ref={scrollContainer}
          onScroll={handleScroll}
          className="relative w-full h-full overflow-y-auto overscroll-contain"
          style={{ position: "relative", overflowY: "auto" }}
        >
          {/* Lead-in spacer */}
          <section
            className="w-full flex flex-col items-center justify-center gap-2 px-6 border-b border-border/50"
            style={{ height: 320 }}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground select-none">
              Interactive Scroll Stage
            </span>
            <span className="text-xs text-muted-foreground/80 select-none">
              ↓ Scroll inside this window to reveal the statement
            </span>
          </section>

          {/* Main reveal statement */}
          <section className="w-full py-16 px-6 sm:px-12 flex items-center justify-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-center leading-[1.35] max-w-2xl">
              <ScrollTextReveal
                container={scrollContainer}
                color={previewColor}
                variant={revealVariant}
                blur={enableBlur}
                offset={["start 82%", "end 32%"]}
              >
                The future of UI design is here. Experience seamless, fluid motion that elevates every interaction.
              </ScrollTextReveal>
            </h2>
          </section>

          {/* Follow-through spacer so scroll reaches 100% revealed cleanly */}
          <section
            className="w-full flex flex-col items-center justify-center gap-2 px-6 border-t border-border/50"
            style={{ height: 360 }}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground select-none">
              ↑ Scroll back up to reverse
            </span>
          </section>
        </div>

        {/* Compact progress readout & quick-jump */}
        <div
          className="absolute bottom-4 right-4 z-20 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-border"
          style={{
            backgroundColor: "hsl(var(--background) / 0.9)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          <span className="font-mono text-[11px] tabular-nums text-foreground min-w-[34px] text-right">
            {scrollPct}%
          </span>
          <span className="w-px h-3.5 bg-border" aria-hidden="true" />
          <button
            type="button"
            onClick={() => jumpTo(scrollPct >= 90 ? "top" : "bottom")}
            className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors cursor-pointer whitespace-nowrap"
          >
            {scrollPct >= 90 ? "↑ Top" : "↓ Reveal"}
          </button>
        </div>
      </div>
    </PreviewContainer>
  );
};

const SHAPE_VARIANTS: SlideUpRevealShape[] = ["rectangle", "rounded", "squircle", "arc", "wave", "curtain", "silk", "holographic"];

export const SlideUpRevealPreview: React.FC = () => {
  const [shape, setShape] = useState<SlideUpRevealShape>("squircle");

  const shapeToTheme: Record<SlideUpRevealShape, SlideUpRevealVariant> = {
    default: "default",
    square: "space",
    rounded: "aurora",
    sharp: "cyberpunk",
    rectangle: "default",
    squircle: "space",
    arc: "cyberpunk",
    wave: "neon",
    curtain: "default",
    silk: "aurora",
    holographic: "cyberpunk",
  };

  return (
    <PreviewContainer
      title="Slide Up Reveal"
      description="A futuristic lockscreen cloth simulator. Drag from the bottom to reveal the energy core and underlying OS."
      isVirtualScreen={false}
      variantLabel="Cloth Shape"
      variants={SHAPE_VARIANTS}
      activeVariant={shape}
      onVariantChange={(v) => setShape(v as SlideUpRevealShape)}
      contentClassName="p-0 border-none overflow-hidden items-stretch justify-stretch"
    >
      <div
        className="w-full relative overflow-hidden bg-black"
        style={{ height: "clamp(420px, 62vh, 580px)" }}
      >
        <SlideUpReveal shape={shape} variant={shapeToTheme[shape]} key={shape} />
      </div>
    </PreviewContainer>
  );
};
