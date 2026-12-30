"use client";

import { ProjectDeckDemo, PuzzleVideoDemo } from "@/components/internal/pro-demos/pro-media-demos";
import { PuzzleGame, type PuzzleGameColor, type PuzzleGameShape, type PuzzleGameSpacing, type PuzzleGameTheme, type PuzzleGameVariant } from "@/components/ui/puzzle-game";
import { TextEditor, type TextEditorColor, type TextEditorShape, type TextEditorSpacing, type TextEditorTheme, type TextEditorVariant } from "@/components/ui/text-editor";
import { AutomationPipeline, type AutomationPipelineColor, type AutomationPipelineShape, type AutomationPipelineSpacing, type AutomationPipelineTheme, type AutomationPipelineVariant } from "@/components/ui/automation-pipeline";

import React from "react";

import { GithubIcon, LinkedinIcon } from "@/icons";
import { Button } from "@/components/ui/button";

import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, type ContextMenuShape, type ContextMenuSpacing } from "@/components/ui/context-menu";
import { cn } from "@/lib/utils";
import VelocityMarquee from "@/components/ui/velocity-marquee";
import { PreviewContainer, DEFAULT_COLORS } from "./preview-engine/PreviewContainer";
import { MigratedPreviews } from "./previews/migrated-previews";
import {
  InputPreview,
  TextareaPreview,
  CheckboxPreview,
  SwitchPreview,
  LabelPreview,
  TabsPreview,
  AvatarPreview,
  ProgressPreview,
  TablePreview,
  BreadcrumbPreview,
  AlertPreview,
  SeparatorPreview,
} from "./previews/essential-previews";
import {
  NavbarPreview,
  PricingPreview,
  BentoGridPreview,
  StatsPreview,
  TestimonialsPreview,
  FAQPreview,
  CTABannerPreview,
  SidebarPreview,
  StepperPreview,
  EmptyStatePreview,
  PopoverPreview,
  DatePickerPreview,
  KbdPreview,
  ThemeTogglePreview,
} from "./previews/section-previews";
import type { PreviewRegistryMap } from "./preview-engine/preview-types";
import {
  ToastPreview,
  ModalPreview,
  DrawerPreview,
  TogglePreview,
  ErrorPagePreview,
  CinematicErrorPreview,
  CalendarPreview,
  CalculatorPreview,
  DynamicFormPreview,
  SelectPreview,
  FileUploadPreview,
  FormBuilderPreview,
  OTPVerificationPreview,
  PremiumOtpInputPreview,
  FilterBuilderPreview,
  HeaderPreview,
  NavMenuPreview,
  SidebarButtonPreview,
  AccordionPreview,
  DockPreview,
  CommandPalettePreview,
  GlobalBreadcrumbPreview,
  ComponentPageSidebarPreview,
  BasicLoaderPreview,
  BoxyRotatePreview,
  BoxyBouncePreview,
  BoxyShiftPreview,
  BasicCardPreview,
  StandardCardPreview,
  GlassPanelPreview,
  HoverGlareCardPreview,
  ExpandingCardPreview,
  NexusCardPreview,
  FooterPreview,
  PremiumUploadButtonPreview,
  InfiniteSliderPreview,
  NoirHero3DPreview,
  PrimaryButtonPreview,
  GlowyButtonPreview,
  SkeuomorphicButtonPreview,
  ClayMorphButtonPreview,
  MinimalButtonPreview,
  TextSystemPreview,
  DotBackgroundPreview,
  ParticlesPreview,
  PerspectiveGridPreview,
  PointCursorPreview,
  KanbanPreview,
  WorkflowPreview,
  RichTextEditorPreview,
  AIChatPreview,
  AutomotiveCarouselPreview,
  ScifiHelmetPreview,
  BmwM4Preview,
  BrowserWindowPreview,
  TerminalPreview,
  CursorGlowButtonPreview,
  ScrollTextRevealPreview,
  SlideUpRevealPreview,
  SearchPreview,
  SearchInputPreview,
  IconsPreview,
  InputOTPPreview,
} from "./previews";
import { ScrollProgress } from "@/components/ui/ScrollProgress";

const VELOCITY_MARQUEE_DEMO_ITEMS = [
  {
    name: "React",
    purpose: "UI Library",
    impact: 95,
    description: "The fundamental view layer allowing declarative component composition.",
  },
  {
    name: "Next.js",
    purpose: "React Framework",
    impact: 100,
    description: "Provides the overarching architecture, routing, and rendering strategies.",
  },
  {
    name: "Tailwind CSS",
    purpose: "Styling Engine",
    impact: 90,
    description: "Utility-first CSS framework enabling rapid UI development without context switching.",
  },
  {
    name: "Framer Motion",
    purpose: "Animation Library",
    impact: 85,
    description: "Powers the fluid, physics-based animations and layout transitions throughout the site.",
  },
  {
    name: "Radix UI",
    purpose: "Accessible Primitives",
    impact: 80,
    description: "Unstyled, accessible components forming the foundation of complex interactive elements.",
  },
  {
    name: "Lucide",
    purpose: "Iconography",
    impact: 70,
    description: "Beautiful, consistent icons providing visual anchors for interactive elements.",
  },
];

/**
 * Registry of all component previews.
 * Previews are extracted into category-based files in ./previews/
 */
export const PreviewRegistry: PreviewRegistryMap = {
  "input-otp": InputOTPPreview,
  ...MigratedPreviews,
  // Essentials
  input: InputPreview,
  textarea: TextareaPreview,
  checkbox: CheckboxPreview,
  switch: SwitchPreview,
  label: LabelPreview,
  tabs: TabsPreview,
  avatar: AvatarPreview,
  progress: ProgressPreview,
  table: TablePreview,
  breadcrumb: BreadcrumbPreview,
  alert: AlertPreview,
  separator: SeparatorPreview,
  // Sections & app shell
  navbar: NavbarPreview,
  pricing: PricingPreview,
  "bento-grid": BentoGridPreview,
  stats: StatsPreview,
  testimonials: TestimonialsPreview,
  faq: FAQPreview,
  "cta-banner": CTABannerPreview,
  sidebar: SidebarPreview,
  stepper: StepperPreview,
  "empty-state": EmptyStatePreview,
  popover: PopoverPreview,
  "date-picker": DatePickerPreview,
  kbd: KbdPreview,
  "theme-toggle": ThemeTogglePreview,
  // Feedback
  toast: ToastPreview,
  modal: ModalPreview,
  drawer: DrawerPreview,
  toggle: TogglePreview,
  "error-page": ErrorPagePreview,
  "cinematic-error": CinematicErrorPreview,

  // Forms
  calendar: CalendarPreview,
  calculator: CalculatorPreview,
  "dynamic-form": DynamicFormPreview,
  select: SelectPreview,
  "file-upload": FileUploadPreview,
  "form-builder": FormBuilderPreview,
  "otp-verification": OTPVerificationPreview,
  "otp-input": PremiumOtpInputPreview,
  "filter-builder": FilterBuilderPreview,

  // Navigation
  header: HeaderPreview,
  menu: NavMenuPreview,
  "sidebar-button": SidebarButtonPreview,
  accordion: AccordionPreview,
  dock: DockPreview,
  "command-palette": CommandPalettePreview,
  "global-breadcrumb": GlobalBreadcrumbPreview,
  "component-page-sidebar": ComponentPageSidebarPreview,

  // Loaders
  "basic-loader": BasicLoaderPreview,
  "boxy-rotate": BoxyRotatePreview,
  "boxy-bounce": BoxyBouncePreview,
  "boxy-shift": BoxyShiftPreview,

  // Cards
  "basic-card": BasicCardPreview,
  card: StandardCardPreview,
  "glass-panel": GlassPanelPreview,
  "hover-glare-card": HoverGlareCardPreview,
  "expanding-card": ExpandingCardPreview,
  "nexus-card": NexusCardPreview,

  // Layout & Buttons
  footer: FooterPreview,
  "premium-upload-button": PremiumUploadButtonPreview,
  "infinite-slider": InfiniteSliderPreview,
  "noir-hero-3d": NoirHero3DPreview,
  primary: PrimaryButtonPreview,
  glowy: GlowyButtonPreview,
  "skeuomorphic-button": SkeuomorphicButtonPreview,
  "clay-morph-button": ClayMorphButtonPreview,
  "minimal-button": MinimalButtonPreview,

  // Typography
  "text-system": TextSystemPreview,

  // Backgrounds & Cursor
  "dot-background": DotBackgroundPreview,
  particles: ParticlesPreview,
  "perspective-grid": PerspectiveGridPreview,
  "point-cursor": PointCursorPreview,

  // Advanced
  kanban: KanbanPreview,
  "workflow-builder": WorkflowPreview,
  "rich-text-editor": RichTextEditorPreview,
  "ai-chat": AIChatPreview,
  "automotive-carousel": AutomotiveCarouselPreview,
  "scifi-helmet": ScifiHelmetPreview,
  "bmw-m4": BmwM4Preview,
  "browser-window": BrowserWindowPreview,
  terminal: TerminalPreview,
  "cursor-glow-button": CursorGlowButtonPreview,
  "scroll-text-reveal": ScrollTextRevealPreview,
  "slide-up-reveal": SlideUpRevealPreview,

  // Search
  search: SearchPreview,
  "search-input": SearchInputPreview,

  icons: IconsPreview,

  "components-grid": function ComponentsGridPreview() {
    const [previewVariant, setPreviewVariant] = React.useState<any>("default");
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewShape, setPreviewShape] = React.useState<string>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<string>("default");
    const [rx, setRx] = React.useState(0);
    const [ry, setRy] = React.useState(0);
    const [gx, setGx] = React.useState(50);
    const [gy, setGy] = React.useState(50);
    const cardRef = React.useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent) => {
      if (previewVariant !== "interactive" || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      setRx((y - 0.5) * -8);
      setRy((x - 0.5) * 8);
      setGx(x * 100);
      setGy(y * 100);
    };

    const handleMouseLeave = () => {
      if (previewVariant !== "interactive") return;
      setRx(0); setRy(0); setGx(50); setGy(50);
    };

    const colorMap: Record<string, string> = {
      default: "bg-primary text-primary-foreground hover:bg-primary/90",
      blue: "bg-blue-600 text-white hover:bg-blue-700",
      emerald: "bg-emerald-600 text-white hover:bg-emerald-700",
      rose: "bg-rose-600 text-white hover:bg-rose-700",
      amber: "bg-amber-600 text-white hover:bg-amber-700",
      violet: "bg-violet-600 text-white hover:bg-violet-700",
      indigo: "bg-indigo-600 text-white hover:bg-indigo-700",
      sky: "bg-sky-600 text-white hover:bg-sky-700",
      slate: "bg-slate-600 text-white hover:bg-slate-700",
      orange: "bg-orange-600 text-white hover:bg-orange-700",
    };

    const bgMap: Record<string, string> = {
      default: "from-primary/5 to-primary/10",
      blue: "from-blue-500/5 to-blue-500/10",
      emerald: "from-emerald-500/5 to-emerald-500/10",
      rose: "from-rose-500/5 to-rose-500/10",
      amber: "from-amber-500/5 to-amber-500/10",
      violet: "from-violet-500/5 to-violet-500/10",
      indigo: "from-indigo-500/5 to-indigo-500/10",
      sky: "from-sky-500/5 to-sky-500/10",
      slate: "from-slate-500/5 to-slate-500/10",
      orange: "from-orange-500/5 to-orange-500/10",
    };

    const borderMap: Record<string, string> = {
      default: "border-border/60 hover:border-foreground/20",
      blue: "border-blue-500/30 hover:border-blue-500/50",
      emerald: "border-emerald-500/30 hover:border-emerald-500/50",
      rose: "border-rose-500/30 hover:border-rose-500/50",
      amber: "border-amber-500/30 hover:border-amber-500/50",
      violet: "border-violet-500/30 hover:border-violet-500/50",
      indigo: "border-indigo-500/30 hover:border-indigo-500/50",
      sky: "border-sky-500/30 hover:border-sky-500/50",
      slate: "border-slate-500/30 hover:border-slate-500/50",
      orange: "border-orange-500/30 hover:border-orange-500/50",
    };

    const variantCardMap: Record<string, string> = {
      default: "border hover: backdrop-blur-xl bg-card/40 dark:bg-card/20",
      elevated: "border hover:shadow-3xl bg-card",
      bordered: "border-2 shadow-none bg-transparent",
      minimal: "border-0 shadow-none bg-transparent hover:bg-muted/10",
      interactive: "border hover: bg-card",
    };

    const variantBgMap: Record<string, string> = {
      default: "bg-linear-to-br transition-all duration-500",
      elevated: "bg-linear-to-br transition-all duration-500",
      bordered: "bg-muted/5",
      minimal: "bg-muted/5",
      interactive: "bg-linear-to-br transition-all duration-500",
    };

    const badgeColorMap: Record<string, string> = {
      default: "border-primary/40 text-primary",
      blue: "border-blue-500/40 text-blue-600 dark:text-blue-500",
      emerald: "border-emerald-500/40 text-emerald-600 dark:text-emerald-500",
      rose: "border-rose-500/40 text-rose-600 dark:text-rose-500",
      amber: "border-amber-500/40 text-amber-600 dark:text-amber-500",
      violet: "border-violet-500/40 text-violet-600 dark:text-violet-500",
      indigo: "border-indigo-500/40 text-indigo-600 dark:text-indigo-500",
      sky: "border-sky-500/40 text-sky-600 dark:text-sky-500",
      slate: "border-slate-500/40 text-slate-600 dark:text-slate-400",
      orange: "border-orange-500/40 text-orange-600 dark:text-orange-500",
    };

    const colorBorderVariants = ["default", "elevated", "bordered", "interactive"];
    const colorPreviewVariants = ["default", "elevated", "interactive"];

    const shapeMap: Record<string, string> = {
      default: "rounded-2xl sm:rounded-3xl",
      square: "rounded-none",
      rounded: "rounded-xl sm:rounded-2xl",
      sharp: "rounded-lg",
    };

    const spacingPadMap: Record<string, string> = {
      "2x": "p-3",
      "4x": "p-4",
      "6x": "p-6",
      "8x": "p-7",
      default: "p-5",
    };

    const variants = ["default", "elevated", "bordered", "minimal", "interactive"] as const;

    return (
      <PreviewContainer
        title="Components Grid"
        description="A responsive grid layout for displaying component cards with preview thumbnails, color themes, shape, and spacing variants."
        variants={variants}
        activeVariant={previewVariant}
        onVariantChange={setPreviewVariant}
        colors={DEFAULT_COLORS}
        activeColor={previewColor}
        onColorChange={setPreviewColor}
        extraControls={
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "square", "rounded", "sharp"] as const).map(s => (
                <button key={s} onClick={() => setPreviewShape(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>
                  {s}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
                <button key={s} onClick={() => setPreviewSpacing(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>
                  {s === "2x" ? "2X" : s === "4x" ? "4X" : s === "6x" ? "6X" : s === "8x" ? "8X" : s}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="w-full flex justify-center px-2 sm:px-4 md:px-6 py-6 md:py-10">
          <div className="w-full max-w-md">
            <div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={previewVariant === "interactive" ? { transform: `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`, transition: 'transform 0.1s ease-out' } : undefined}
              className={cn("flex flex-col overflow-hidden transition-all duration-500 group", variantCardMap[previewVariant], shapeMap[previewShape], colorBorderVariants.includes(previewVariant) && borderMap[previewColor])}
            >
              <div className="relative w-full min-h-50 sm:min-h-55 flex-1 overflow-hidden bg-muted/10 flex items-center justify-center">
                <div className={cn("absolute inset-0 z-0 transition-all duration-500", variantBgMap[previewVariant], colorPreviewVariants.includes(previewVariant) && bgMap[previewColor])} />
                <div className="relative z-10">
                  <button className={cn("px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-black/10", colorMap[previewColor])}>
                    Click me
                  </button>
                </div>
                {previewVariant === "interactive" && (
                  <div
                    className="absolute inset-0 z-30 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                    style={{ background: `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.12) 0%, transparent 60%)` }}
                  />
                )}
              </div>
              <div className={cn(spacingPadMap[previewSpacing], "pb-2")}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-[9px] uppercase tracking-widest font-bold h-4", badgeColorMap[previewColor])}>UI</span>
                </div>
                <h3 className="text-lg font-bold italic transition-colors truncate">Button</h3>
              </div>
              <div className={cn(spacingPadMap[previewSpacing], "pt-0 mt-auto")}>
                <p className="text-muted-foreground text-xs line-clamp-2 leading-relaxed mb-4">
                  A versatile button component with color themes, variants, and shape/spacing options for any interaction.
                </p>
              </div>
            </div>
          </div>
        </div>
      </PreviewContainer>
    );
  },

  "velocity-marquee": function VelocityMarqueePreview() {
    const [color, setColor] = React.useState<any>("default");
    const [shape, setShape] = React.useState<any>("default");
    const [spacing, setSpacing] = React.useState<any>("default");
    const [paused, setPaused] = React.useState(false);
    const [boost, setBoost] = React.useState(0);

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
        title="Velocity Marquee"
        description="A dual-track infinite marquee whose speed, skew, and direction respond smoothly to scroll velocity."
        colors={DEFAULT_COLORS}
        activeColor={color}
        onColorChange={setColor}
        contentClassName="p-0 overflow-hidden items-stretch justify-stretch"
        extraControls={
          <div className="flex flex-col gap-5 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                Shape
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "square", "rounded", "sharp"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setShape(s)} className={pillClass(shape === s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                Spacing
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "2x", "4x", "6x", "8x"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setSpacing(s)} className={pillClass(spacing === s, true)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        }
      >
        <div className="relative w-full flex flex-col justify-between bg-background py-6 sm:py-8 overflow-hidden">
          <VelocityMarquee
            items={VELOCITY_MARQUEE_DEMO_ITEMS}
            color={color}
            shape={shape}
            spacing={spacing}
            paused={paused}
            velocityBoost={boost}
          />

          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 pt-4">
            <span className="font-mono text-[11px] text-muted-foreground">
              Scroll the page to accelerate &amp; tilt the tracks
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-border bg-muted/40">
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  setBoost((b) => (b === -2.5 ? 0 : -2.5));
                }}
                className={pillClass(!paused && boost < 0)}
              >
                Reverse
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className={pillClass(paused)}
              >
                {paused ? "Play" : "Pause"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  setBoost((b) => (b === 2.5 ? 0 : 2.5));
                }}
                className={pillClass(!paused && boost > 0)}
              >
                Boost
              </button>
            </div>
          </div>
        </div>
      </PreviewContainer>
    );
  },

  // Previews not yet moved (as per specific list)
  button: function StandardButtonPreview() {
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewVariant, setPreviewVariant] = React.useState<any>("solid");
    const [previewSize, setPreviewSize] = React.useState<any>("md");
    const [previewShape, setPreviewShape] = React.useState<any>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<any>("default");

    return (
      <PreviewContainer 
        title="Standard Button" 
        description="The foundational button component built on Radix UI Slot with Future UI standard styling."
        colors={DEFAULT_COLORS} activeColor={previewColor} onColorChange={setPreviewColor} 
        variants={["solid", "outline", "ghost", "link"]} activeVariant={previewVariant} onVariantChange={setPreviewVariant}
        extraControls={
          <>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Size</span>
              <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
                {(["sm", "md", "lg", "icon"] as const).map(s => (
                  <button key={s} onClick={() => setPreviewSize(s)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewSize === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
              <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
                {(["default", "square", "rounded", "sharp"] as const).map(s => (
                  <button key={s} onClick={() => setPreviewShape(s)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
              <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
                {(["default", "2x", "4x", "6x", "8x"] as const).map(s => (
                  <button key={s} onClick={() => setPreviewSpacing(s)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap ${previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}>{s}</button>
                ))}
              </div>
            </div>
          </>
        }
      >
        <div className="w-full flex items-center justify-center p-4 md:p-12 min-h-75">
          <div className="flex flex-wrap gap-8 items-center justify-center w-full">
            <Button variant={previewVariant} color={previewColor} size={previewSize} shape={previewShape} spacing={previewSpacing}>
              {previewSize === "icon" ? <GithubIcon className="w-4 h-4" /> : (
                <>
                  <GithubIcon className="w-4 h-4" />
                  GitHub
                </>
              )}
            </Button>
            <Button variant={previewVariant} color={previewColor} size={previewSize} shape={previewShape} spacing={previewSpacing}>
              {previewSize === "icon" ? <LinkedinIcon className="w-4 h-4" /> : "LinkedIn"}
            </Button>
            <Button variant={previewVariant} color={previewColor} size={previewSize} shape={previewShape} spacing={previewSpacing}>
              {previewSize === "icon" ? "A" : "Primary Action"}
            </Button>
          </div>
        </div>
      </PreviewContainer>
    );
  },
  "scroll-progress": function ScrollProgressPreview() {
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewSize, setPreviewSize] = React.useState<any>("md");
    const [previewTheme, setPreviewTheme] = React.useState<
      "default" | "modern" | "clean" | "futuristic" | "brutal" | "halftone"
    >("default");
    const [previewShape, setPreviewShape] = React.useState<
      "default" | "square" | "rounded" | "sharp"
    >("default");
    const [showTrack, setShowTrack] = React.useState(true);
    const [scrollPct, setScrollPct] = React.useState(0);

    const handleScroll = React.useCallback(() => {
      const el = scrollRef.current;
      if (!el) return;
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.round(Math.min(1, Math.max(0, el.scrollTop / max)) * 100));
    }, []);

    const jumpTo = (target: "top" | "bottom") => {
      const el = scrollRef.current;
      if (!el) return;
      el.scrollTo({
        top: target === "bottom" ? el.scrollHeight : 0,
        behavior: "smooth",
      });
    };

    const pillClass = (active: boolean, uppercase = false) =>
      cn(
        "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
        uppercase ? "uppercase" : "capitalize",
        active
          ? "bg-background text-foreground ring-1 ring-border"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
      );

    const chapters = [
      {
        num: "01",
        title: "Scroll-linked reading feedback",
        body: "Track progress along any viewport or nested scrollable container without layout thrashing or scroll-event jank.",
      },
      {
        num: "02",
        title: "GPU-composited transform scaling",
        body: "Animates solely with scaleX from the left edge so frames remain crisp at 60–120fps even on dense documentation pages.",
      },
      {
        num: "03",
        title: "Spring-damped physics",
        body: "Framer Motion's spring interpolation smooths abrupt wheel ticks into fluid, physical motion while respecting prefers-reduced-motion.",
      },
      {
        num: "04",
        title: "Adaptive theme & token system",
        body: "Supports all 10 Future UI colors, 6 surface themes, 5 bar thicknesses, and 4 edge shapes out of the box.",
      },
      {
        num: "05",
        title: "Zero-config global or scoped placement",
        body: "Pin globally to the top of a layout with position=\"fixed\", or scope inside a card or article drawer with a container ref.",
      },
    ];

    return (
      <PreviewContainer
        title="Scroll Progress"
        description="A minimal scroll progress indicator with theme, color, size, and shape customization."
        colors={DEFAULT_COLORS}
        activeColor={previewColor}
        onColorChange={setPreviewColor}
        contentClassName="p-0 overflow-hidden items-stretch justify-stretch"
        extraControls={
          <div className="flex flex-col gap-5 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                Theme
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setPreviewTheme(t)} className={pillClass(previewTheme === t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                Size
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["sm", "md", "lg", "xl", "2xl"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setPreviewSize(s)} className={pillClass(previewSize === s, true)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                Shape
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "square", "rounded", "sharp"] as const).map((sh) => (
                  <button key={sh} type="button" onClick={() => setPreviewShape(sh)} className={pillClass(previewShape === sh)}>
                    {sh}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                Track
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                <button type="button" onClick={() => setShowTrack(true)} className={pillClass(showTrack)}>
                  Visible
                </button>
                <button type="button" onClick={() => setShowTrack(false)} className={pillClass(!showTrack)}>
                  Hidden
                </button>
              </div>
            </div>
          </div>
        }
      >
        <div className="relative w-full h-[380px] sm:h-[420px] bg-background overflow-hidden">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="w-full h-full overflow-y-auto overscroll-contain scroll-smooth"
          >
            <div className="w-full max-w-2xl mx-auto px-6 sm:px-10 py-10 sm:py-12 pb-20 space-y-10">
              <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-4">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  Interactive Preview · Scroll Inside
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  ↓ Scroll down
                </span>
              </div>

              {chapters.map((item) => (
                <section
                  key={item.num}
                  className="py-6 sm:py-8 border-b border-border/50 last:border-b-0 space-y-3"
                >
                  <span className="font-mono text-[11px] tracking-widest text-muted-foreground">
                    {item.num}
                  </span>
                  <h4 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h4>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-muted-foreground max-w-prose">
                    {item.body}
                  </p>
                </section>
              ))}

              <div className="pt-4 pb-6 flex items-center justify-center">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  End of article · 100% read
                </span>
              </div>
            </div>
          </div>

          {/* Pinned directly to top edge of the scrollable preview viewport */}
          <ScrollProgress
            position="absolute"
            container={scrollRef}
            color={previewColor}
            size={previewSize}
            theme={previewTheme}
            shape={previewShape}
            showTrack={showTrack}
          />

          {/* Compact floating progress readout & quick-jump */}
          <div
            className="absolute bottom-4 right-4 z-30 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-border"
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
              onClick={() => jumpTo(scrollPct >= 95 ? "top" : "bottom")}
              className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors cursor-pointer whitespace-nowrap"
            >
              {scrollPct >= 95 ? "↑ Top" : "↓ End"}
            </button>
          </div>
        </div>
      </PreviewContainer>
    );
  },
  "puzzle-video": () => <PuzzleVideoDemo />,
  "puzzle-game": function PuzzleGamePreview() {
    const [layout, setLayout] = React.useState<"default" | "compact">("default");
    const [gridSize, setGridSize] = React.useState<3 | 4>(3);
    const [variant, setVariant] = React.useState<PuzzleGameVariant>("solid");
    const [theme, setTheme] = React.useState<PuzzleGameTheme>("default");
    const [color, setColor] = React.useState<PuzzleGameColor>("default");
    const [shape, setShape] = React.useState<PuzzleGameShape>("default");
    const [spacing, setSpacing] = React.useState<PuzzleGameSpacing>("default");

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
        title="Puzzle Game"
        description="An interactive sliding-tile puzzle game with move counter, solvable shuffle, and arrow-key support."
        variants={["default", "compact"] as const}
        activeVariant={layout}
        onVariantChange={(v) => setLayout(v as "default" | "compact")}
        colors={DEFAULT_COLORS}
        activeColor={color}
        onColorChange={(c) => setColor(c as PuzzleGameColor)}
        extraControls={
          <div className="flex flex-col gap-5 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Grid</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {([3, 4] as const).map((g) => (
                  <button key={g} type="button" onClick={() => setGridSize(g)} className={pillClass(gridSize === g)}>
                    {g}×{g}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Style Variant</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["solid", "outline", "ghost", "link"] as const).map((v) => (
                  <button key={v} type="button" onClick={() => setVariant(v)} className={pillClass(variant === v)}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">UI Theme</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setTheme(t)} className={pillClass(theme === t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "square", "rounded", "sharp"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setShape(s)} className={pillClass(shape === s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "2x", "4x", "6x", "8x"] as const).map((sp) => (
                  <button key={sp} type="button" onClick={() => setSpacing(sp)} className={pillClass(spacing === sp, true)}>
                    {sp}
                  </button>
                ))}
              </div>
            </div>
          </div>
        }
      >
        <PuzzleGame
          gridSize={gridSize}
          compact={layout === "compact"}
          variant={variant}
          theme={theme}
          color={color}
          shape={shape}
          spacing={spacing}
        />
      </PreviewContainer>
    );
  },
  "text-editor": function TextEditorPreview() {
    const [layout, setLayout] = React.useState<"default" | "compact">("default");
    const [variant, setVariant] = React.useState<TextEditorVariant>("solid");
    const [theme, setTheme] = React.useState<TextEditorTheme>("default");
    const [color, setColor] = React.useState<TextEditorColor>("default");
    const [shape, setShape] = React.useState<TextEditorShape>("default");
    const [spacing, setSpacing] = React.useState<TextEditorSpacing>("default");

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
        title="Text Editor"
        description="A lightweight live contentEditable text editor with formatting toolbar and live word count."
        variants={["default", "compact"] as const}
        activeVariant={layout}
        onVariantChange={(v) => setLayout(v as "default" | "compact")}
        colors={DEFAULT_COLORS}
        activeColor={color}
        onColorChange={(c) => setColor(c as TextEditorColor)}
        extraControls={
          <div className="flex flex-col gap-5 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Style Variant</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["solid", "outline", "ghost", "link"] as const).map((v) => (
                  <button key={v} type="button" onClick={() => setVariant(v)} className={pillClass(variant === v)}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">UI Theme</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setTheme(t)} className={pillClass(theme === t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "square", "rounded", "sharp"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setShape(s)} className={pillClass(shape === s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "2x", "4x", "6x", "8x"] as const).map((sp) => (
                  <button key={sp} type="button" onClick={() => setSpacing(sp)} className={pillClass(spacing === sp, true)}>
                    {sp}
                  </button>
                ))}
              </div>
            </div>
          </div>
        }
      >
        <TextEditor
          compact={layout === "compact"}
          variant={variant}
          theme={theme}
          color={color}
          shape={shape}
          spacing={spacing}
        />
      </PreviewContainer>
    );
  },
  "automation-pipeline": function AutomationPipelinePreview() {
    const [layout, setLayout] = React.useState<"default" | "compact">("default");
    const [variant, setVariant] = React.useState<AutomationPipelineVariant>("solid");
    const [theme, setTheme] = React.useState<AutomationPipelineTheme>("default");
    const [color, setColor] = React.useState<AutomationPipelineColor>("default");
    const [shape, setShape] = React.useState<AutomationPipelineShape>("default");
    const [spacing, setSpacing] = React.useState<AutomationPipelineSpacing>("default");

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
        title="Automation Pipeline"
        description="A lightweight linear workflow pipeline with step selection, dynamic nodes, and animated run playback."
        variants={["default", "compact"] as const}
        activeVariant={layout}
        onVariantChange={(v) => setLayout(v as "default" | "compact")}
        colors={DEFAULT_COLORS}
        activeColor={color}
        onColorChange={(c) => setColor(c as AutomationPipelineColor)}
        extraControls={
          <div className="flex flex-col gap-5 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Style Variant</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["solid", "outline", "ghost", "link"] as const).map((v) => (
                  <button key={v} type="button" onClick={() => setVariant(v)} className={pillClass(variant === v)}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">UI Theme</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "modern", "clean", "futuristic", "brutal", "halftone"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setTheme(t)} className={pillClass(theme === t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "square", "rounded", "sharp"] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setShape(s)} className={pillClass(shape === s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {(["default", "2x", "4x", "6x", "8x"] as const).map((sp) => (
                  <button key={sp} type="button" onClick={() => setSpacing(sp)} className={pillClass(spacing === sp, true)}>
                    {sp}
                  </button>
                ))}
              </div>
            </div>
          </div>
        }
      >
        <AutomationPipeline
          compact={layout === "compact"}
          variant={variant}
          theme={theme}
          color={color}
          shape={shape}
          spacing={spacing}
        />
      </PreviewContainer>
    );
  },
  "context-menu": function ContextMenuPreview() {
    const [previewVariant, setPreviewVariant] = React.useState<any>("default");
    const [previewColor, setPreviewColor] = React.useState<any>("default");
    const [previewShape, setPreviewShape] = React.useState<ContextMenuShape>("default");
    const [previewSpacing, setPreviewSpacing] = React.useState<ContextMenuSpacing>("default");
    const [bookmarksChecked, setBookmarksChecked] = React.useState(true);
    const [urlsChecked, setUrlsChecked] = React.useState(false);
    const [person, setPerson] = React.useState("pedro");

    const variants = ["default", "elevated", "bordered", "minimal", "premium"] as const;
    const shapes = ["default", "square", "rounded", "sharp"] as const;
    const spacings = ["default", "2x", "4x", "6x", "8x"] as const;

    return (
      <PreviewContainer
        title="Context Menu"
        description="A right-click context menu with layout variants, color themes, shape, and spacing controls."
        variants={variants}
        activeVariant={previewVariant}
        onVariantChange={setPreviewVariant}
        colors={DEFAULT_COLORS}
        activeColor={previewColor}
        onColorChange={setPreviewColor}
        extraControls={
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-4 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {shapes.map(s => (
                <button key={s} onClick={() => setPreviewShape(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewShape === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>
                  {s}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-2 p-1.5 bg-muted/30 rounded-xl w-full">
              {spacings.map(s => (
                <button key={s} onClick={() => setPreviewSpacing(s)} className={cn("px-4 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all duration-300 whitespace-nowrap", previewSpacing === s ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/40")}>
                  {s === "2x" ? "2X" : s === "4x" ? "4X" : s === "6x" ? "6X" : s === "8x" ? "8X" : s}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="w-full flex items-center justify-center p-8 md:p-16">
          <ContextMenu variant={previewVariant} color={previewColor} shape={previewShape} spacing={previewSpacing}>
            <ContextMenuTrigger>
              <div className="w-80 h-48 border-2 border-dashed border-muted-foreground/30 rounded-2xl flex items-center justify-center text-muted-foreground text-sm font-medium select-none bg-muted/5 hover:bg-muted/10 transition-colors cursor-context-menu">
                Right-click here
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-56">
              <ContextMenuItem inset={false}>
                Back
                <ContextMenuShortcut>⌘[</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem inset={false} disabled>
                Forward
                <ContextMenuShortcut>⌘]</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem inset={false}>
                Reload
                <ContextMenuShortcut>⌘R</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuSub>
                <ContextMenuSubTrigger inset={false}>More Tools</ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-48">
                  <ContextMenuItem>Save Page As… <ContextMenuShortcut>⌘S</ContextMenuShortcut></ContextMenuItem>
                  <ContextMenuItem>Create Shortcut…</ContextMenuItem>
                  <ContextMenuItem>Name Window…</ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuSeparator />
              <ContextMenuCheckboxItem checked={bookmarksChecked} onCheckedChange={setBookmarksChecked}>
                Show Bookmarks Bar
                <ContextMenuShortcut>⌘⇧B</ContextMenuShortcut>
              </ContextMenuCheckboxItem>
              <ContextMenuCheckboxItem checked={urlsChecked} onCheckedChange={setUrlsChecked}>
                Show Full URLs
              </ContextMenuCheckboxItem>
              <ContextMenuSeparator />
              <ContextMenuLabel inset={false}>People</ContextMenuLabel>
              <ContextMenuRadioGroup value={person} onValueChange={setPerson}>
                <ContextMenuRadioItem value="pedro">Pedro Duarte</ContextMenuRadioItem>
                <ContextMenuRadioItem value="colm">Colm Tuite</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      </PreviewContainer>
    );
  },

  "project-deck": () => <ProjectDeckDemo />,
};
