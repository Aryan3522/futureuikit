"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import {
  DEMO_SHAPES,
  DEMO_SPACINGS,
  DEMO_THEMES,
  DEMO_VARIANTS,
  ProDemoShell,
  useDemoPreset,
  type DemoColor,
  type DemoShape,
  type DemoSpacing,
  type DemoTheme,
  type DemoVariant,
} from "./demo-shell";
import { cn } from "@/lib/utils";

/* ─────────────────────────── 12. Automotive Carousel ─────────────────────────── */

const CARS = [
  { name: "GT-R Noir", power: "565 HP", accel: "2.9s", top: "196 mph", tag: "Track Spec" },
  { name: "M4 Competition", power: "503 HP", accel: "3.4s", top: "180 mph", tag: "Twin-Turbo I6" },
  { name: "Aero Concept EV", power: "820 HP", accel: "2.2s", top: "212 mph", tag: "All-Electric" },
];

export function AutomotiveCarouselDemo() {
  return (
    <ProDemoShell title="Automotive Carousel" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <AutomotiveInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function AutomotiveInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  colorStyle: { bgSolid: string; bgSoft: string; text: string; hex: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(false);
  const car = CARS[idx];

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % CARS.length), 2800);
    return () => window.clearInterval(id);
  }, [auto]);

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-2xl space-y-4", surfaceClass)}>
      <div
        className={cn("relative overflow-hidden border border-border bg-muted/30 p-6 sm:p-8 flex flex-col justify-between min-h-[200px]", shapeClass)}
        style={{ backgroundImage: `radial-gradient(circle at 80% 25%, ${colorStyle.hex}22, transparent 58%)` }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className={cn("px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider rounded-full", colorStyle.bgSoft)}>
            {car.tag}
          </span>
          <button
            type="button"
            onClick={() => setAuto((a) => !a)}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background px-2.5 font-mono text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {auto ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {auto ? "Pause" : "Auto"}
          </button>
        </div>

        <div className="my-4 space-y-1">
          <p className="font-mono text-[11px] text-muted-foreground">0{idx + 1} / 0{CARS.length}</p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            {car.name}
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border/60 font-mono text-xs">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase">Power</p>
            <p className="font-semibold text-foreground">{car.power}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase">0–60</p>
            <p className="font-semibold text-foreground">{car.accel}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase">Top Speed</p>
            <p className="font-semibold text-foreground inline-flex items-center gap-1">
              <Gauge className={cn("h-3 w-3", colorStyle.text)} /> {car.top}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => setIdx((i) => (i - 1 + CARS.length) % CARS.length)}
          className={cn("inline-flex h-9 w-9 items-center justify-center border border-border bg-background hover:bg-muted cursor-pointer", shapeClass)}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2">
          {CARS.map((c, i) => (
            <button
              key={c.name}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIdx(i)}
              className={cn("h-2 rounded-full transition-all cursor-pointer", i === idx ? cn("w-6", colorStyle.bgSolid) : "w-2 bg-border")}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => setIdx((i) => (i + 1) % CARS.length)}
          className={cn("inline-flex h-9 w-9 items-center justify-center border border-border bg-background hover:bg-muted cursor-pointer", shapeClass)}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────── 13. Cinematic Error (Full Interactive Page) ─────────────────────────── */

type CinematicErrorDemoTheme = "default" | "modern" | "clean" | "futuristic" | "brutal" | "halftone" | "simple";
type ErrorCodeKey = "404" | "500" | "501" | "403" | "503";

const CINEMATIC_THEMES: readonly CinematicErrorDemoTheme[] = [
  "default",
  "modern",
  "clean",
  "futuristic",
  "brutal",
  "halftone",
  "simple",
];

const ERROR_PRESETS: Record<ErrorCodeKey, { code: ErrorCodeKey; title: string; description: string }> = {
  "404": {
    code: "404",
    title: "Lost in the void",
    description: "The reality you are looking for has collapsed or never existed in this timeline.",
  },
  "500": {
    code: "500",
    title: "System collapse",
    description: "An unexpected internal fault interrupted this dimension. Our engineers have been notified.",
  },
  "501": {
    code: "501",
    title: "Not implemented",
    description: "This capability has not yet been forged in the current build of the universe.",
  },
  "403": {
    code: "403",
    title: "Access denied",
    description: "You lack the clearance required to enter this restricted sector.",
  },
  "503": {
    code: "503",
    title: "Service offline",
    description: "Systems are momentarily out of phase while syncing. Please retry shortly.",
  },
};

const ERROR_CODES: readonly ErrorCodeKey[] = ["404", "500", "501", "403", "503"];

const CINEMATIC_COLOR_MAP: Record<
  DemoColor,
  { radial: string; bg: string; text: string; bgSoft: string; border: string; brutalBg: string; hoverBg: string; textHover: string }
> = {
  default: { radial: "rgba(128,128,128,0.5)", bg: "bg-primary", text: "text-primary", bgSoft: "bg-primary/10", border: "border-primary/20", brutalBg: "bg-white dark:bg-zinc-900 border-foreground text-foreground", hoverBg: "hover:bg-primary", textHover: "hover:text-primary-foreground" },
  blue: { radial: "#2563eb", bg: "bg-blue-600 dark:bg-blue-500", text: "text-blue-600 dark:text-blue-500", bgSoft: "bg-blue-600/10 dark:bg-blue-500/10", border: "border-blue-600/20 dark:border-blue-500/20", brutalBg: "bg-blue-500 dark:bg-blue-600 border-blue-600 dark:border-blue-400 text-white", hoverBg: "hover:bg-blue-600 dark:hover:bg-blue-500", textHover: "hover:text-white" },
  emerald: { radial: "#16a34a", bg: "bg-emerald-600 dark:bg-emerald-500", text: "text-emerald-600 dark:text-emerald-500", bgSoft: "bg-emerald-600/10 dark:bg-emerald-500/10", border: "border-emerald-600/20 dark:border-emerald-500/20", brutalBg: "bg-emerald-500 dark:bg-emerald-600 border-emerald-600 dark:border-emerald-400 text-white", hoverBg: "hover:bg-emerald-600 dark:hover:bg-emerald-500", textHover: "hover:text-white" },
  rose: { radial: "#e11d48", bg: "bg-rose-600 dark:bg-rose-500", text: "text-rose-600 dark:text-rose-500", bgSoft: "bg-rose-600/10 dark:bg-rose-500/10", border: "border-rose-600/20 dark:border-rose-500/20", brutalBg: "bg-rose-500 dark:bg-rose-600 border-rose-600 dark:border-rose-400 text-white", hoverBg: "hover:bg-rose-600 dark:hover:bg-rose-500", textHover: "hover:text-white" },
  amber: { radial: "#d97706", bg: "bg-amber-600 dark:bg-amber-500", text: "text-amber-600 dark:text-amber-500", bgSoft: "bg-amber-600/10 dark:bg-amber-500/10", border: "border-amber-600/20 dark:border-amber-500/20", brutalBg: "bg-amber-500 dark:bg-amber-600 border-amber-600 dark:border-amber-400 text-white", hoverBg: "hover:bg-amber-600 dark:hover:bg-amber-500", textHover: "hover:text-white" },
  violet: { radial: "#7c3aed", bg: "bg-violet-600 dark:bg-violet-500", text: "text-violet-600 dark:text-violet-500", bgSoft: "bg-violet-600/10 dark:bg-violet-500/10", border: "border-violet-600/20 dark:border-violet-500/20", brutalBg: "bg-violet-500 dark:bg-violet-600 border-violet-600 dark:border-violet-400 text-white", hoverBg: "hover:bg-violet-600 dark:hover:bg-violet-500", textHover: "hover:text-white" },
  indigo: { radial: "#4f46e5", bg: "bg-indigo-600 dark:bg-indigo-500", text: "text-indigo-600 dark:text-indigo-500", bgSoft: "bg-indigo-600/10 dark:bg-indigo-500/10", border: "border-indigo-600/20 dark:border-indigo-500/20", brutalBg: "bg-indigo-500 dark:bg-indigo-600 border-indigo-600 dark:border-indigo-400 text-white", hoverBg: "hover:bg-indigo-600 dark:hover:bg-indigo-500", textHover: "hover:text-white" },
  sky: { radial: "#0284c7", bg: "bg-sky-600 dark:bg-sky-500", text: "text-sky-600 dark:text-sky-500", bgSoft: "bg-sky-600/10 dark:bg-sky-500/10", border: "border-sky-600/20 dark:border-sky-500/20", brutalBg: "bg-sky-500 dark:bg-sky-600 border-sky-600 dark:border-sky-400 text-white", hoverBg: "hover:bg-sky-600 dark:hover:bg-sky-500", textHover: "hover:text-white" },
  slate: { radial: "#475569", bg: "bg-slate-600 dark:bg-slate-400", text: "text-slate-600 dark:text-slate-400", bgSoft: "bg-slate-600/10 dark:bg-slate-500/10", border: "border-slate-600/20 dark:border-slate-500/20", brutalBg: "bg-slate-500 dark:bg-slate-600 border-slate-600 dark:border-slate-400 text-white", hoverBg: "hover:bg-slate-600 dark:hover:bg-slate-500", textHover: "hover:text-white" },
  orange: { radial: "#ea580c", bg: "bg-orange-600 dark:bg-orange-500", text: "text-orange-600 dark:text-orange-500", bgSoft: "bg-orange-600/10 dark:bg-orange-500/10", border: "border-orange-600/20 dark:border-orange-500/20", brutalBg: "bg-orange-500 dark:bg-orange-600 border-orange-600 dark:border-orange-400 text-white", hoverBg: "hover:bg-orange-600 dark:hover:bg-orange-500", textHover: "hover:text-white" },
};

const getCinematicButtonShape = (shape: DemoShape) => {
  switch (shape) {
    case "square":
      return "rounded-none";
    case "sharp":
      return "rounded-md";
    case "rounded":
      return "rounded-xl";
    default:
      return "rounded-full";
  }
};

const getCinematicContainerShape = (shape: DemoShape) => {
  switch (shape) {
    case "square":
      return "rounded-none";
    case "sharp":
      return "rounded-lg";
    case "rounded":
      return "rounded-2xl";
    default:
      return "rounded-3xl";
  }
};

const getCinematicSpacing = (spacing: DemoSpacing) => {
  switch (spacing) {
    case "2x":
      return "mt-4 gap-4";
    case "4x":
      return "mt-6 gap-5";
    case "6x":
      return "mt-8 gap-6";
    case "8x":
      return "mt-12 gap-8";
    default:
      return "mt-8 gap-6";
  }
};

export function CinematicErrorDemo() {
  const preset = useDemoPreset();
  const [errorCode, setErrorCode] = useState<ErrorCodeKey>("404");
  const [previewColor, setPreviewColor] = useState<DemoColor>(preset?.color ?? "default");
  const [previewVariant, setPreviewVariant] = useState<DemoVariant>(preset?.variant ?? "solid");
  const [previewTheme, setPreviewTheme] = useState<CinematicErrorDemoTheme>(
    (preset?.theme as CinematicErrorDemoTheme) ?? "modern"
  );
  const [previewShape, setPreviewShape] = useState<DemoShape>(preset?.shape ?? "default");
  const [previewSpacing, setPreviewSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active
        ? "bg-background text-foreground ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  const extraControls = (
    <div className="flex flex-col gap-5 w-full">
      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
          Error Type
        </span>
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
          {ERROR_CODES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setErrorCode(code)}
              className={pillClass(errorCode === code)}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
          Theme
        </span>
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
          {CINEMATIC_THEMES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setPreviewTheme(t)}
              className={pillClass(previewTheme === t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
        <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
          Shape
        </span>
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
          {DEMO_SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setPreviewShape(s)}
              className={pillClass(previewShape === s)}
            >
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
          {DEMO_SPACINGS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setPreviewSpacing(s)}
              className={pillClass(previewSpacing === s, true)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PreviewContainer
      title="Cinematic Error"
      description="A dramatic and immersive full-page error screen with mouse-tracking 3D parallax."
      canvasClassName="p-0 overflow-hidden bg-transparent"
      contentClassName="p-0 bg-transparent border-0 min-h-[540px] sm:min-h-[600px]"
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={(next) => setPreviewColor(next as DemoColor)}
      variants={DEMO_VARIANTS}
      activeVariant={previewVariant}
      onVariantChange={(next) => setPreviewVariant(next as DemoVariant)}
      extraControls={extraControls}
    >
      <div className="w-full h-full min-h-[540px] sm:min-h-[600px] relative overflow-hidden">
        <CinematicErrorInner
          errorCode={errorCode}
          onChangeError={setErrorCode}
          color={previewColor}
          variant={previewVariant}
          theme={previewTheme}
          shape={previewShape}
          spacing={previewSpacing}
        />
      </div>
    </PreviewContainer>
  );
}

function CinematicErrorInner({
  errorCode,
  onChangeError,
  color,
  variant,
  theme,
  shape,
  spacing,
}: {
  errorCode: ErrorCodeKey;
  onChangeError: (code: ErrorCodeKey) => void;
  color: DemoColor;
  variant: DemoVariant;
  theme: CinematicErrorDemoTheme;
  shape: DemoShape;
  spacing: DemoSpacing;
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { damping: 50, stiffness: 400 });
  const smoothY = useSpring(mouseY, { damping: 50, stiffness: 400 });

  const rotateX = useTransform(smoothY, [-1, 1], [15, -15]);
  const rotateY = useTransform(smoothX, [-1, 1], [-15, 15]);
  const textX = useTransform(smoothX, [-1, 1], [-20, 20]);
  const textY = useTransform(smoothY, [-1, 1], [-20, 20]);
  const glowX = useTransform(smoothX, [-1, 1], [-60, 60]);
  const glowY = useTransform(smoothY, [-1, 1], [-60, 60]);

  useEffect(() => {
    if (!actionNotice) return;
    const id = window.setTimeout(() => setActionNotice(null), 2000);
    return () => window.clearTimeout(id);
  }, [actionNotice]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    mouseX.set(((e.clientX - left) / width) * 2 - 1);
    mouseY.set(((e.clientY - top) / height) * 2 - 1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const currentError = ERROR_PRESETS[errorCode];
  const isLink = variant === "link";
  const isOutline = variant === "outline";
  const isGhost = variant === "ghost";
  const isSolid = variant === "solid" || (!isLink && !isOutline && !isGhost);

  const activeTheme = CINEMATIC_COLOR_MAP[color];
  const shapeClass = getCinematicButtonShape(shape);
  const spacingClass = getCinematicSpacing(spacing);
  const is3D = !prefersReducedMotion && (theme === "modern" || theme === "futuristic" || theme === "default");

  const errorSizeClass = isLink
    ? "text-[72px] md:text-[116px]"
    : theme === "clean" || theme === "simple"
      ? "text-[110px] md:text-[210px]"
      : theme === "modern" || theme === "default" || theme === "halftone"
        ? "text-[140px] md:text-[260px]"
        : "text-[120px] md:text-[230px]";

  const backgrounds = (
    <>
      {(theme === "modern" || theme === "default") && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <motion.div
            className="absolute inset-0 opacity-40 dark:opacity-25 transition-opacity duration-700"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${activeTheme.radial} 0%, transparent 50%)`,
              x: glowX,
              y: glowY,
            }}
          />
          <div className="absolute inset-0 bg-background/80 backdrop-blur-[64px]" />
        </div>
      )}

      {theme === "futuristic" && (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden bg-background">
          <div
            className={cn("absolute inset-0 opacity-20", activeTheme.text)}
            style={{
              backgroundSize: "40px 40px",
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            }}
          />
          <motion.div
            className="absolute inset-0 opacity-30 mix-blend-screen"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${activeTheme.radial} 0%, transparent 60%)`,
              x: glowX,
              y: glowY,
            }}
          />
        </div>
      )}

      {theme === "brutal" && (
        <div className="absolute inset-0 z-0 pointer-events-none bg-background">
          <div
            className={cn("absolute inset-0 opacity-10", activeTheme.bg)}
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, currentColor 0, currentColor 2px, transparent 2px, transparent 10px)",
            }}
          />
        </div>
      )}

      {theme === "halftone" && (
        <div className="absolute inset-0 z-0 pointer-events-none bg-background">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(${activeTheme.radial} 2px, transparent 2px)`,
              backgroundSize: "16px 16px",
            }}
          />
        </div>
      )}

      {(theme === "clean" || theme === "simple") && (
        <div className="absolute inset-0 z-0 pointer-events-none bg-background" />
      )}
    </>
  );

  const errorText = (
    <motion.div style={is3D ? { x: textX, y: textY } : undefined} className="relative">
      {theme === "futuristic" ? (
        <div className="relative">
          <h1
            className={cn(
              errorSizeClass,
              "font-black leading-none tracking-tighter mix-blend-screen",
              activeTheme.text
            )}
            style={{ textShadow: "4px 0px 0px rgba(255,0,0,0.45), -4px 0px 0px rgba(0,255,255,0.45)" }}
          >
            {currentError.code}
          </h1>
          <h1
            className={cn(
              "absolute inset-0 font-black leading-none tracking-tighter blur-xl mix-blend-screen opacity-50 pointer-events-none",
              errorSizeClass,
              activeTheme.text
            )}
          >
            {currentError.code}
          </h1>
        </div>
      ) : theme === "brutal" ? (
        <h1
          className={cn(
            errorSizeClass,
            "font-black leading-none tracking-tighter uppercase border-b-8",
            !isLink && "mb-4 pb-2",
            activeTheme.text,
            activeTheme.border
          )}
        >
          {currentError.code}
        </h1>
      ) : theme === "clean" || theme === "simple" ? (
        <h1 className={cn(errorSizeClass, "font-light leading-none tracking-tight text-foreground opacity-90 select-none")}>
          {currentError.code}
        </h1>
      ) : (
        <>
          <h1
            className={cn(
              errorSizeClass,
              "font-black leading-none tracking-tighter text-transparent bg-clip-text bg-linear-to-b from-foreground via-foreground/80 to-transparent opacity-90 select-none"
            )}
          >
            {currentError.code}
          </h1>
          <h1
            className={cn(
              "absolute top-0 left-0 w-full text-center font-black leading-none tracking-tighter blur-[60px] opacity-30 select-none -z-10 mix-blend-screen pointer-events-none",
              errorSizeClass,
              activeTheme.text
            )}
          >
            {currentError.code}
          </h1>
        </>
      )}
    </motion.div>
  );

  const descriptionText = (
    <div className={cn("space-y-2 text-center", isLink && "text-left space-y-1")}>
      <h2
        className={cn(
          "text-2xl md:text-4xl font-bold tracking-tight text-foreground",
          isLink && "text-xl md:text-2xl",
          theme === "clean" && "font-medium",
          theme === "brutal" && "uppercase font-black text-3xl md:text-5xl",
          theme === "brutal" && isLink && "text-2xl md:text-3xl",
          theme === "futuristic" && "font-mono tracking-widest uppercase"
        )}
      >
        {currentError.title}
      </h2>
      <p
        className={cn(
          "text-muted-foreground text-sm md:text-base leading-relaxed",
          isLink && "text-xs md:text-sm max-w-sm",
          theme === "brutal" && "font-bold text-foreground",
          theme === "futuristic" && "font-mono text-xs"
        )}
      >
        {currentError.description}
      </p>
    </div>
  );

  const actionButton = (
    <div className={cn("flex flex-wrap items-center gap-3", isLink ? "justify-start" : "justify-center")}>
      <button
        type="button"
        onClick={() => setActionNotice(`Return Home triggered from ${currentError.code} error page`)}
        className={cn(
          "group relative inline-flex items-center justify-center gap-2 overflow-hidden font-semibold transition-all duration-200 cursor-pointer",
          shapeClass,
          spacing === "2x"
            ? "px-6 h-10 text-xs"
            : spacing === "6x"
              ? "px-10 h-14 text-base"
              : spacing === "8x"
                ? "px-12 h-16 text-lg"
                : "px-8 h-12 text-sm",
          isLink && "bg-transparent border-0 hover:bg-transparent underline underline-offset-4 px-2",
          theme === "brutal" && !isLink
            ? cn("border-4 border-foreground font-black uppercase active:translate-x-[2px] active:translate-y-[2px]", activeTheme.brutalBg)
            : theme === "futuristic" && !isLink
              ? cn("border border-dashed hover:scale-105 font-mono uppercase tracking-widest bg-black/50 text-white", activeTheme.border)
              : theme === "clean" && !isLink
                ? cn("border-none font-medium bg-transparent", activeTheme.text, "hover:opacity-70")
                : theme === "simple" && !isLink
                  ? cn(color === "default" ? "bg-foreground text-background" : cn(activeTheme.bg, "text-white"), "hover:opacity-90")
                  : !isLink
                    ? cn("border hover:scale-105 active:scale-95", activeTheme.bgSoft, activeTheme.text, activeTheme.border, activeTheme.hoverBg, activeTheme.textHover)
                    : cn(activeTheme.text)
        )}
      >
        <ArrowLeft className={cn("w-4 h-4 transition-transform duration-200", theme !== "brutal" && !isLink && "group-hover:-translate-x-1")} />
        Return Home
      </button>
    </div>
  );

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative w-full h-full min-h-[540px] sm:min-h-[600px] flex items-center justify-center overflow-hidden",
        isSolid || isOutline ? "bg-background" : "bg-transparent"
      )}
      style={{ perspective: "1000px" }}
    >
      {/* In-page quick error code switcher */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-1 rounded-full border border-border bg-background/85 backdrop-blur-md p-1">
        {ERROR_CODES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => onChangeError(code)}
            className={cn(
              "px-3 py-1 rounded-full font-mono text-[11px] font-medium transition-colors cursor-pointer",
              errorCode === code
                ? cn(color === "default" ? "bg-foreground text-background" : cn(activeTheme.bg, "text-white"))
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
            )}
          >
            {code}
          </button>
        ))}
      </div>

      {/* Interactive action confirmation pill */}
      {actionNotice && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full border border-border bg-background/95 font-mono text-[11px] text-foreground whitespace-nowrap">
          {actionNotice}
        </div>
      )}

      {isSolid && backgrounds}

      {isOutline ? (
        <div
          className={cn(
            "relative z-10 flex flex-col items-center justify-center w-full h-full min-h-[540px] sm:min-h-[600px] border-2 overflow-hidden",
            activeTheme.border,
            activeTheme.bgSoft,
            getCinematicContainerShape(shape)
          )}
        >
          {backgrounds}
          <motion.div
            style={is3D ? { rotateX, rotateY } : undefined}
            className="relative z-10 flex flex-col items-center justify-center h-full w-full p-8 md:p-20"
          >
            {errorText}
            <motion.div
              key={currentError.code}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className={cn("flex flex-col items-center max-w-md relative z-20 mt-6", spacingClass)}
            >
              {descriptionText}
              {actionButton}
            </motion.div>
          </motion.div>
        </div>
      ) : isLink ? (
        <motion.div
          style={is3D ? { rotateX, rotateY } : undefined}
          className="relative z-10 flex flex-col md:flex-row items-center justify-center w-full h-full px-8 md:px-16 gap-8 md:gap-16 py-16"
        >
          {errorText}
          <motion.div
            key={currentError.code}
            initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className={cn("flex flex-col items-center md:items-start max-w-md relative z-20", spacingClass)}
          >
            {descriptionText}
            {actionButton}
          </motion.div>
        </motion.div>
      ) : isGhost ? (
        <motion.div
          style={is3D ? { rotateX, rotateY } : undefined}
          className="relative z-10 flex flex-col items-center justify-center w-full h-full px-4 py-16 opacity-85 hover:opacity-100 transition-opacity duration-500"
        >
          {errorText}
          <motion.div
            key={currentError.code}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className={cn("flex flex-col items-center max-w-md relative z-20", spacingClass)}
          >
            {descriptionText}
            {actionButton}
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          style={is3D ? { rotateX, rotateY } : undefined}
          className="relative z-10 flex flex-col items-center justify-center w-full h-full px-4 py-16"
        >
          {errorText}
          <motion.div
            key={currentError.code}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className={cn("flex flex-col items-center max-w-md relative z-20", spacingClass)}
          >
            {descriptionText}
            {actionButton}
          </motion.div>
        </motion.div>
      )}

      {(isSolid || isOutline) && (
        <div
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.03] pointer-events-none mix-blend-overlay z-30"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")',
          }}
        />
      )}
    </div>
  );
}

/* ─────────────────────────── 14. Project Deck ─────────────────────────── */

const DECK_CARDS = [
  { title: "Future UI Core", role: "Design System", year: "2026", summary: "91 free CLI components built on React 19 & Tailwind CSS 4." },
  { title: "MendSpire Studio", role: "Product Platform", year: "2026", summary: "Interactive templates and motion-first developer tooling." },
  { title: "Icon Engine", role: "Animated SVGs", year: "2026", summary: "303 Framer Motion-powered icons exported from futureuikit/icons." },
];

export function ProjectDeckDemo() {
  return (
    <ProDemoShell title="Project Deck" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <ProjectDeckInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function ProjectDeckInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  colorStyle: { bgSolid: string; bgSoft: string; text: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-md space-y-5", surfaceClass)}>
      <div className="relative h-[196px]">
        {DECK_CARDS.map((card, i) => {
          const offset = (i - active + DECK_CARDS.length) % DECK_CARDS.length;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => setActive((a) => (a + 1) % DECK_CARDS.length)}
              style={{
                transform: `translateY(${offset * 12}px) scale(${1 - offset * 0.05})`,
                zIndex: DECK_CARDS.length - offset,
                opacity: 1 - offset * 0.22,
              }}
              className={cn(
                "absolute inset-x-0 top-0 p-5 text-left border border-border bg-card transition-all duration-300 cursor-pointer",
                shapeClass
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={cn("rounded-full px-2 py-0.5 font-mono text-[10px] uppercase", colorStyle.bgSoft)}>
                  {card.role}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{card.year}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground">{card.title}</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{card.summary}</p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setActive((a) => (a - 1 + DECK_CARDS.length) % DECK_CARDS.length)} className={cn("inline-flex h-8 items-center gap-1 px-3 border border-border bg-background text-xs hover:bg-muted cursor-pointer", shapeClass)}>
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </button>
        <span className="font-mono text-[11px] text-muted-foreground">
          {active + 1} / {DECK_CARDS.length}
        </span>
        <button type="button" onClick={() => setActive((a) => (a + 1) % DECK_CARDS.length)} className={cn("inline-flex h-8 items-center gap-1 px-3 text-xs font-medium cursor-pointer", shapeClass, colorStyle.bgSolid)}>
          Next <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────── 15. Puzzle Video (Original Preview) ─────────────────────────── */

const PV_ACCENT: Record<DemoColor, { stroke: string; glow: string }> = {
  default: { stroke: "hsl(var(--border))", glow: "hsl(var(--foreground) / 0.08)" },
  blue: { stroke: "rgba(59, 130, 246, 0.55)", glow: "rgba(59, 130, 246, 0.18)" },
  emerald: { stroke: "rgba(16, 185, 129, 0.55)", glow: "rgba(16, 185, 129, 0.18)" },
  rose: { stroke: "rgba(244, 63, 94, 0.55)", glow: "rgba(244, 63, 94, 0.18)" },
  amber: { stroke: "rgba(245, 158, 11, 0.58)", glow: "rgba(245, 158, 11, 0.18)" },
  violet: { stroke: "rgba(139, 92, 246, 0.58)", glow: "rgba(139, 92, 246, 0.18)" },
  indigo: { stroke: "rgba(99, 102, 241, 0.58)", glow: "rgba(99, 102, 241, 0.18)" },
  sky: { stroke: "rgba(14, 165, 233, 0.55)", glow: "rgba(14, 165, 233, 0.18)" },
  slate: { stroke: "rgba(100, 116, 139, 0.55)", glow: "rgba(100, 116, 139, 0.16)" },
  orange: { stroke: "rgba(249, 115, 22, 0.58)", glow: "rgba(249, 115, 22, 0.18)" },
};

const PV_RADIUS_PX: Record<DemoShape, number> = {
  square: 0,
  sharp: 8,
  default: 20,
  rounded: 30,
};

const pvSpacingStyle = (spacing: DemoSpacing): React.CSSProperties => {
  switch (spacing) {
    case "2x": return { paddingTop: 16, paddingBottom: 16 };
    case "4x": return { paddingTop: 28, paddingBottom: 28 };
    case "6x": return { paddingTop: 40, paddingBottom: 40 };
    case "8x": return { paddingTop: 56, paddingBottom: 56 };
    default: return { paddingTop: 24, paddingBottom: 24 };
  }
};

const pvClamp01 = (v: number) => Math.max(0, Math.min(1, v));
const pvPseudoRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  // Avoid engine-specific Math.sin precision in the first rendered transforms.
  return Math.round((x - Math.floor(x)) * 1e7) / 1e7;
};

interface PvPieceShape {
  i: number;
  logicalBounds: { x: number; y: number; w: number; h: number };
  paddingPercents: { top: number; right: number; bottom: number; left: number };
  tracePath: (ctx: CanvasRenderingContext2D, videoW: number, videoH: number, cornerRadius: number) => void;
  randX: number;
  randY: number;
  randZ: number;
  randRotX: number;
  randRotY: number;
  randRotZ: number;
  randOffset: number;
}

type PvRawPiece = Omit<
  PvPieceShape,
  "i" | "randX" | "randY" | "randZ" | "randRotX" | "randRotY" | "randRotZ" | "randOffset"
>;

const pvDrawEdge = (ctx: CanvasRenderingContext2D, len: number, tabSize: number, dir: number) => {
  if (dir === 0) {
    ctx.lineTo(len, 0);
    return;
  }
  const safeTab = Math.min(tabSize, len * 0.28);
  const cx = len / 2;
  const cy = -safeTab * dir;
  const neckW = safeTab * 0.3;
  const headW = safeTab * 0.5;
  ctx.lineTo(cx - safeTab, 0);
  ctx.bezierCurveTo(cx - neckW, 0, cx - neckW, cy * 0.1, cx - neckW, cy * 0.4);
  ctx.bezierCurveTo(cx - neckW, cy * 0.7, cx - headW, cy, cx, cy);
  ctx.bezierCurveTo(cx + headW, cy, cx + neckW, cy * 0.7, cx + neckW, cy * 0.4);
  ctx.bezierCurveTo(cx + neckW, cy * 0.1, cx + neckW, 0, cx + safeTab, 0);
  ctx.lineTo(len, 0);
};

const pvSplitConvexPoly = (
  poly: { x: number; y: number }[],
  P: { x: number; y: number },
  N: { x: number; y: number }
) => {
  const poly1: { x: number; y: number }[] = [];
  const poly2: { x: number; y: number }[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % poly.length];
    const d1 = (p1.x - P.x) * N.x + (p1.y - P.y) * N.y;
    const d2 = (p2.x - P.x) * N.x + (p2.y - P.y) * N.y;
    if (d1 >= -1e-9) poly1.push(p1);
    else poly2.push(p1);
    if (d1 * d2 < -1e-9) {
      const t = d1 / (d1 - d2);
      const intersect = { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
      poly1.push(intersect);
      poly2.push(intersect);
    }
  }
  return [poly1, poly2];
};

const pvGenerateGlassPieces = (depth: number, seed: number): PvRawPiece[] => {
  let shards = [[{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]];
  let s = seed;
  for (let i = 0; i < depth; i++) {
    const newShards: { x: number; y: number }[][] = [];
    for (const shard of shards) {
      let cx = 0;
      let cy = 0;
      shard.forEach((p) => { cx += p.x; cy += p.y; });
      cx /= shard.length;
      cy /= shard.length;
      const angle = pvPseudoRandom(s++) * Math.PI * 2;
      const N = { x: Math.cos(angle), y: Math.sin(angle) };
      const P = { x: cx + (pvPseudoRandom(s++) - 0.5) * 0.36, y: cy + (pvPseudoRandom(s++) - 0.5) * 0.36 };
      const [p1, p2] = pvSplitConvexPoly(shard, P, N);
      if (p1.length > 2) newShards.push(p1);
      if (p2.length > 2) newShards.push(p2);
    }
    shards = newShards;
  }
  return shards.map((shard) => {
    const minX = Math.min(...shard.map((p) => p.x));
    const maxX = Math.max(...shard.map((p) => p.x));
    const minY = Math.min(...shard.map((p) => p.y));
    const maxY = Math.max(...shard.map((p) => p.y));
    return {
      logicalBounds: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
      paddingPercents: { top: 0, right: 0, bottom: 0, left: 0 },
      tracePath: (ctx: CanvasRenderingContext2D, vw: number, vh: number) => {
        ctx.beginPath();
        shard.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x * vw, p.y * vh);
          else ctx.lineTo(p.x * vw, p.y * vh);
        });
        ctx.closePath();
      },
    };
  });
};

const pvGenerateJigsawPieces = (rows: number, cols: number, isUneven: boolean, seed: number): PvRawPiece[] => {
  const shapes: PvRawPiece[] = [];
  const nodes: { x: number; y: number }[][] = [];
  let s = seed;
  for (let r = 0; r <= rows; r++) {
    nodes[r] = [];
    for (let c = 0; c <= cols; c++) {
      let x = c / cols;
      let y = r / rows;
      if (isUneven && r > 0 && r < rows && c > 0 && c < cols) {
        x += (pvPseudoRandom(s++) - 0.5) * (0.45 / cols);
        y += (pvPseudoRandom(s++) - 0.5) * (0.45 / rows);
      }
      nodes[r][c] = { x, y };
    }
  }
  const horizTabs: number[][] = [];
  const vertTabs: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    horizTabs[r] = [];
    vertTabs[r] = [];
    for (let c = 0; c <= cols; c++) {
      horizTabs[r][c] = pvPseudoRandom(s++) > 0.5 ? 1 : -1;
      vertTabs[r][c] = pvPseudoRandom(s++) > 0.5 ? 1 : -1;
    }
  }
  const globalTabSizePctX = (1 / cols) * 0.28;
  const globalTabSizePctY = (1 / rows) * 0.28;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const TL = nodes[r][c];
      const TR = nodes[r][c + 1];
      const BR = nodes[r + 1][c + 1];
      const BL = nodes[r + 1][c];
      const topDir = r === 0 ? 0 : -vertTabs[r][c];
      const rightDir = c === cols - 1 ? 0 : horizTabs[r][c + 1];
      const bottomDir = r === rows - 1 ? 0 : vertTabs[r + 1][c];
      const leftDir = c === 0 ? 0 : -horizTabs[r][c];
      const minX = Math.min(TL.x, TR.x, BR.x, BL.x);
      const maxX = Math.max(TL.x, TR.x, BR.x, BL.x);
      const minY = Math.min(TL.y, TR.y, BR.y, BL.y);
      const maxY = Math.max(TL.y, TR.y, BR.y, BL.y);
      const logicalBounds = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
      const paddingPercents = {
        top: topDir !== 0 ? (globalTabSizePctY / logicalBounds.h) * 100 : 0,
        right: rightDir !== 0 ? (globalTabSizePctX / logicalBounds.w) * 100 : 0,
        bottom: bottomDir !== 0 ? (globalTabSizePctY / logicalBounds.h) * 100 : 0,
        left: leftDir !== 0 ? (globalTabSizePctX / logicalBounds.w) * 100 : 0,
      };
      const tracePath = (ctx: CanvasRenderingContext2D, vw: number, vh: number, cornerRadius: number) => {
        const tabSize = Math.min(vw / cols, vh / rows) * 0.22;
        const maxAllowedRadius = Math.min(vw / cols, vh / rows) * 0.35;
        const radius = Math.min(cornerRadius, maxAllowedRadius);
        ctx.beginPath();
        const drawSegment = (p1: { x: number; y: number }, p2: { x: number; y: number }, dir: number, cr: number) => {
          const dx = (p2.x - p1.x) * vw;
          const dy = (p2.y - p1.y) * vh;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          ctx.save();
          ctx.translate(p1.x * vw, p1.y * vh);
          ctx.rotate(angle);
          if (dir === 0 && cr > 0 && dist > cr) {
            pvDrawEdge(ctx, dist - cr, tabSize, 0);
            ctx.quadraticCurveTo(dist, 0, dist, cr);
          } else {
            pvDrawEdge(ctx, dist, tabSize, dir);
          }
          ctx.restore();
        };
        const isTopLeft = r === 0 && c === 0;
        if (isTopLeft && radius > 0) ctx.moveTo(TL.x * vw + radius, TL.y * vh);
        else ctx.moveTo(TL.x * vw, TL.y * vh);
        drawSegment(TL, TR, topDir, r === 0 && c === cols - 1 ? radius : 0);
        drawSegment(TR, BR, rightDir, r === rows - 1 && c === cols - 1 ? radius : 0);
        drawSegment(BR, BL, bottomDir, r === rows - 1 && c === 0 ? radius : 0);
        drawSegment(BL, TL, leftDir, isTopLeft ? radius : 0);
        ctx.closePath();
      };
      shapes.push({ logicalBounds, paddingPercents, tracePath });
    }
  }
  return shapes;
};

function PvPuzzlePiece({
  piece,
  scatterProgress,
  reducedMotion,
  setCanvasRef,
}: {
  piece: PvPieceShape;
  scatterProgress: MotionValue<number>;
  reducedMotion: boolean;
  setCanvasRef: (el: HTMLCanvasElement | null) => void;
}) {
  const startStop = Math.max(0.03, Math.min(0.32, 0.16 + piece.randOffset * 0.45));
  const endStop = Math.max(0.68, Math.min(0.97, 0.84 + piece.randOffset * 0.45));
  const staggeredRaw = useTransform(scatterProgress, [0, startStop, endStop, 1], [0, 0.04, 0.94, 1]);
  const scatterSpring = useSpring(staggeredRaw, { mass: 1.0, stiffness: 150, damping: 20 });

  const x = useTransform(scatterSpring, [0, 1], [0, reducedMotion ? 0 : piece.randX]);
  const y = useTransform(scatterSpring, [0, 1], [0, reducedMotion ? 0 : piece.randY]);
  const z = useTransform(scatterSpring, [0, 1], [0, reducedMotion ? 0 : piece.randZ]);
  const rotX = useTransform(scatterSpring, [0, 1], [0, reducedMotion ? 0 : piece.randRotX]);
  const rotY = useTransform(scatterSpring, [0, 1], [0, reducedMotion ? 0 : piece.randRotY]);
  const rotZ = useTransform(scatterSpring, [0, 1], [0, reducedMotion ? 0 : piece.randRotZ]);
  const scale = useTransform(scatterSpring, [0, 0.04, 1], [1.004, 1, 0.98]);

  return (
    <motion.div
      className="absolute will-change-transform"
      style={{
        width: `${piece.logicalBounds.w * 100}%`,
        height: `${piece.logicalBounds.h * 100}%`,
        left: `${piece.logicalBounds.x * 100}%`,
        top: `${piece.logicalBounds.y * 100}%`,
        x, y, z, rotateX: rotX, rotateY: rotY, rotateZ: rotZ, scale,
        transformStyle: "preserve-3d",
      }}
    >
      <canvas
        ref={setCanvasRef}
        className="absolute block pointer-events-none"
        style={{
          width: `calc(100% + ${piece.paddingPercents.left + piece.paddingPercents.right}%)`,
          height: `calc(100% + ${piece.paddingPercents.top + piece.paddingPercents.bottom}%)`,
          left: `-${piece.paddingPercents.left}%`,
          top: `-${piece.paddingPercents.top}%`,
        }}
      />
    </motion.div>
  );
}

function PuzzleVideoInner({
  src,
  variant,
  aspectRatio,
  rows,
  cols,
  scatter,
  color,
  theme,
  shape,
  spacing,
  className,
}: {
  src: string;
  variant: "jigsaw" | "jigsaw-uneven" | "glass";
  aspectRatio: "landscape" | "portrait" | "square" | "video";
  rows: number;
  cols: number;
  scatter: number;
  color: DemoColor;
  theme: DemoTheme;
  shape: DemoShape;
  spacing: DemoSpacing;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [isMobile, setIsMobile] = useState(false);
  const [isMediaReady, setIsMediaReady] = useState(false);
  const [hasMediaError, setHasMediaError] = useState(false);
  const isAssembled = scatter <= 0.02;
  const [videoVisible, setVideoVisible] = useState(false);
  const isVideoVisible = isAssembled && isMediaReady && !hasMediaError && videoVisible;

  const accent = PV_ACCENT[color];
  const cornerRadius = PV_RADIUS_PX[shape];

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    const initId = window.setTimeout(checkMobile, 0);
    window.addEventListener("resize", checkMobile);
    return () => {
      window.clearTimeout(initId);
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const activeRows = isMobile ? Math.min(rows, 3) : rows;
  const activeCols = isMobile ? Math.min(cols, 2) : cols;

  const pieces = useMemo(() => {
    const rawShapes =
      variant === "glass"
        ? pvGenerateGlassPieces(isMobile ? 3 : 4, 12345)
        : variant === "jigsaw-uneven"
          ? pvGenerateJigsawPieces(activeRows, activeCols, true, 54321)
          : pvGenerateJigsawPieces(activeRows, activeCols, false, 98765);
    const spreadX = isMobile ? 64 : 132;
    const spreadY = isMobile ? 54 : 96;
    const depth = isMobile ? 220 : 420;
    return rawShapes.map((pieceShape, i) => ({
      ...pieceShape,
      i,
      randX: (pvPseudoRandom(i * 7 + 1) - 0.5) * spreadX,
      randY: (pvPseudoRandom(i * 7 + 2) - 0.5) * spreadY,
      randZ: (pvPseudoRandom(i * 7 + 3) - 0.5) * depth,
      randRotX: (pvPseudoRandom(i * 7 + 4) - 0.5) * 28,
      randRotY: (pvPseudoRandom(i * 7 + 5) - 0.5) * 28,
      randRotZ: (pvPseudoRandom(i * 7 + 6) - 0.5) * 44,
      randOffset: (pvPseudoRandom(i * 7 + 7) - 0.5) * 0.6,
    }));
  }, [variant, activeCols, activeRows, isMobile]);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start end", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", () => {});
  const scatterProgress = useMotionValue(pvClamp01(scatter));

  useEffect(() => {
    scatterProgress.set(pvClamp01(scatter));
  }, [scatter, scatterProgress]);

  useEffect(() => {
    const shouldShow = isAssembled && isMediaReady && !hasMediaError;
    const timeout = setTimeout(
      () => setVideoVisible(shouldShow),
      shouldShow ? (prefersReducedMotion ? 0 : 280) : 0
    );
    return () => clearTimeout(timeout);
  }, [isAssembled, isMediaReady, hasMediaError, prefersReducedMotion]);

  const drawPieces = useCallback(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container || video.readyState < 2) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return;
    const rect = container.getBoundingClientRect();
    const targetW = Math.max(1, rect.width);
    const targetH = Math.max(1, rect.height);
    const targetAspect = targetW / targetH;
    const videoAspect = vw / vh;
    const maxLogicalW = isMobile ? 640 : 1080;
    const scaleDown = Math.min(1, maxLogicalW / targetW);
    const renderW = Math.max(1, Math.round(targetW * scaleDown));
    const renderH = Math.max(1, Math.round(targetH * scaleDown));
    const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);

    let sx = 0; let sy = 0; let sw = vw; let sh = vh;
    if (videoAspect > targetAspect) {
      sw = vh * targetAspect;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / targetAspect;
      sy = (vh - sh) / 2;
    }

    const pieceCornerRadius = variant === "glass" ? 0 : cornerRadius * scaleDown;

    canvasRefs.current.forEach((canvas, idx) => {
      const p = pieces[idx];
      if (!canvas || !p) return;
      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) return;

      const logicalWPx = p.logicalBounds.w * renderW;
      const logicalHPx = p.logicalBounds.h * renderH;
      const padLeftPx = (p.paddingPercents.left / 100) * logicalWPx;
      const padTopPx = (p.paddingPercents.top / 100) * logicalHPx;
      const padRightPx = (p.paddingPercents.right / 100) * logicalWPx;
      const padBottomPx = (p.paddingPercents.bottom / 100) * logicalHPx;
      const canvasW = Math.max(1, Math.ceil(logicalWPx + padLeftPx + padRightPx));
      const canvasH = Math.max(1, Math.ceil(logicalHPx + padTopPx + padBottomPx));
      const backingW = Math.ceil(canvasW * dpr);
      const backingH = Math.ceil(canvasH * dpr);
      if (canvas.width !== backingW) canvas.width = backingW;
      if (canvas.height !== backingH) canvas.height = backingH;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, canvasW, canvasH);

      const globalOffsetX = p.logicalBounds.x * renderW - padLeftPx;
      const globalOffsetY = p.logicalBounds.y * renderH - padTopPx;

      const extrudeSteps = variant === "glass" ? 3 : 4;
      for (let i = extrudeSteps; i >= 1; i -= 1) {
        ctx.save();
        ctx.translate(0, i);
        ctx.translate(-globalOffsetX, -globalOffsetY);
        p.tracePath(ctx, renderW, renderH, pieceCornerRadius);
        const shade = Math.floor(14 + (extrudeSteps - i) * 7);
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade + 4})`;
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(-globalOffsetX, -globalOffsetY);
      p.tracePath(ctx, renderW, renderH, pieceCornerRadius);
      ctx.clip();
      try { ctx.drawImage(video, sx, sy, sw, sh, 0, 0, renderW, renderH); } catch {}
      ctx.restore();

      ctx.save();
      ctx.translate(-globalOffsetX, -globalOffsetY);
      p.tracePath(ctx, renderW, renderH, pieceCornerRadius);
      ctx.clip();
      ctx.save(); ctx.translate(1, 1); p.tracePath(ctx, renderW, renderH, pieceCornerRadius); ctx.lineWidth = 1.6; ctx.strokeStyle = "rgba(0, 0, 0, 0.42)"; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(-1, -1); p.tracePath(ctx, renderW, renderH, pieceCornerRadius); ctx.lineWidth = 1.25; ctx.strokeStyle = variant === "glass" ? "rgba(255, 255, 255, 0.48)" : "rgba(255, 255, 255, 0.3)"; ctx.stroke(); ctx.restore();
      ctx.restore();

      if (color !== "default") {
        ctx.save();
        ctx.translate(-globalOffsetX, -globalOffsetY);
        p.tracePath(ctx, renderW, renderH, pieceCornerRadius);
        ctx.lineWidth = 1;
        ctx.strokeStyle = accent.stroke;
        ctx.stroke();
        ctx.restore();
      }
    });
  }, [accent.stroke, color, cornerRadius, isMobile, pieces, variant]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    if (isVideoVisible) {
      if (video.paused) video.play().catch(() => {});
    } else {
      if (!video.paused) video.pause();
      drawPieces();
    }
  }, [drawPieces, isVideoVisible]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handleReady = () => { setIsMediaReady(true); setHasMediaError(false); drawPieces(); };
    const handleError = () => { setHasMediaError(true); setIsMediaReady(false); };
    video.addEventListener("loadeddata", handleReady);
    video.addEventListener("canplay", handleReady);
    video.addEventListener("seeked", drawPieces);
    video.addEventListener("error", handleError);
    if (video.readyState >= 2) handleReady();
    return () => {
      video.removeEventListener("loadeddata", handleReady);
      video.removeEventListener("canplay", handleReady);
      video.removeEventListener("seeked", drawPieces);
      video.removeEventListener("error", handleError);
    };
  }, [drawPieces, src]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => drawPieces());
    ro.observe(container);
    return () => ro.disconnect();
  }, [drawPieces]);

  const frameStyle: React.CSSProperties = {
    borderRadius: cornerRadius,
    borderStyle: "solid",
    borderWidth: theme === "brutal" ? 4 : 1,
    borderColor: theme === "brutal" ? (color === "default" ? "hsl(var(--foreground))" : accent.stroke) : accent.stroke,
    backgroundColor: theme === "modern" ? "hsl(var(--card) / 0.65)" : "hsl(var(--card))",
    backdropFilter: theme === "modern" ? "blur(14px)" : undefined,
    WebkitBackdropFilter: theme === "modern" ? "blur(14px)" : undefined,
  };

  return (
    <div
      className="w-full flex justify-center overflow-visible"
      style={{
        ...pvSpacingStyle(spacing),
        ...(theme === "halftone"
          ? { backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.14) 1px, transparent 1px)", backgroundSize: "14px 14px" }
          : {}),
      }}
    >
      <div
        ref={containerRef}
        className={cn(
          "relative w-full mx-auto",
          {
            "max-w-4xl aspect-video": aspectRatio === "video" || aspectRatio === "landscape",
            "max-w-[260px] sm:max-w-[300px] aspect-[9/16]": aspectRatio === "portrait",
            "max-w-[360px] sm:max-w-[440px] aspect-square": aspectRatio === "square",
          },
          className
        )}
        style={{ perspective: "1800px" }}
      >
        <motion.div
          aria-hidden="true"
          animate={{ opacity: isVideoVisible ? 1 : 0.45 }}
          transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
          className="absolute -inset-6 pointer-events-none rounded-[32px]"
          style={{ background: `radial-gradient(60% 60% at 50% 50%, ${accent.glow}, transparent 75%)` }}
        />

        {theme === "futuristic" && (
          <div aria-hidden="true" className="absolute -inset-2 pointer-events-none z-30">
            <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2" style={{ borderColor: accent.stroke }} />
            <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2" style={{ borderColor: accent.stroke }} />
            <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2" style={{ borderColor: accent.stroke }} />
            <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2" style={{ borderColor: accent.stroke }} />
          </div>
        )}

        {(!isMediaReady || hasMediaError) && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center px-6"
            style={{ ...frameStyle, zIndex: 15, backgroundColor: "hsl(var(--muted) / 0.55)", color: "hsl(var(--muted-foreground))" }}
          >
            {hasMediaError ? (
              <>
                <span className="text-xs font-mono uppercase tracking-widest">Video Unavailable</span>
                <span className="text-xs max-w-xs opacity-80">Check that the media source URL is reachable.</span>
              </>
            ) : (
              <>
                <span
                  className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: "hsl(var(--muted-foreground) / 0.35)", borderTopColor: "hsl(var(--foreground))" }}
                />
                <span className="text-[11px] font-mono uppercase tracking-widest">Preparing puzzle frame</span>
              </>
            )}
          </div>
        )}

        <motion.div
          animate={{ opacity: isVideoVisible ? 1 : 0, scale: isVideoVisible ? 1 : 0.985 }}
          transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
          className="absolute inset-0 w-full h-full overflow-hidden z-10"
          style={frameStyle}
        >
          <video ref={videoRef} src={src} muted playsInline loop crossOrigin="anonymous" preload="auto" className="w-full h-full object-cover" />
          {theme === "clean" && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ borderRadius: cornerRadius, border: "1px solid rgba(255,255,255,0.12)" }} />
          )}
        </motion.div>

        <motion.div
          aria-hidden="true"
          animate={{ opacity: isVideoVisible ? 0 : 0.5 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="absolute inset-0 pointer-events-none z-0"
          style={{ borderRadius: cornerRadius, border: `1px dashed ${accent.stroke}` }}
        />

        <motion.div
          animate={{ opacity: isMediaReady && !isVideoVisible ? 1 : 0 }}
          transition={{ duration: isVideoVisible ? 0.35 : 0.25, ease: "easeOut" }}
          className="absolute inset-0 pointer-events-none z-20"
          style={{ transformStyle: "preserve-3d" }}
        >
          {pieces.map((p) => (
            <PvPuzzlePiece
              key={`${variant}-${activeRows}-${activeCols}-${p.i}`}
              piece={p}
              scatterProgress={scatterProgress}
              reducedMotion={prefersReducedMotion}
              setCanvasRef={(el) => { canvasRefs.current[p.i] = el; }}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

export function PuzzleVideoDemo() {
  const preset = useDemoPreset();
  const [variant, setVariant] = useState<"jigsaw" | "jigsaw-uneven" | "glass">("jigsaw");
  const [aspectRatio, setAspectRatio] = useState<"landscape" | "portrait" | "square" | "video">("video");
  const [previewColor, setPreviewColor] = useState<DemoColor>(preset?.color ?? "default");
  const [theme, setTheme] = useState<DemoTheme>(preset?.theme ?? "default");
  const [shape, setShape] = useState<DemoShape>(preset?.shape ?? "default");
  const [spacing, setSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");
  const [scatterValue, setScatterValue] = useState(0.32);

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active ? "bg-background text-foreground ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 1) return;
    const next = Math.max(0, Math.min(1, scatterValue + e.deltaY * 0.0012));
    if (next !== scatterValue) setScatterValue(Number(next.toFixed(3)));
  };

  const pctAssembled = Math.round((1 - scatterValue) * 100);

  return (
    <PreviewContainer
      title="Puzzle Video"
      description="A video player that shatters into physical 3D jigsaw or glass pieces and smoothly reassembles."
      variantLabel="Puzzle Style"
      variants={["jigsaw", "jigsaw-uneven", "glass"]}
      activeVariant={variant}
      onVariantChange={(v) => setVariant(v as "jigsaw" | "jigsaw-uneven" | "glass")}
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={(c) => setPreviewColor(c as DemoColor)}
      align="center"
      contentClassName="p-0 overflow-hidden"
      extraControls={
        <div className="flex flex-col gap-5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Theme</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_THEMES.map((t) => (
                <button key={t} type="button" onClick={() => setTheme(t)} className={pillClass(theme === t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Aspect Ratio</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {(["video", "square", "portrait"] as const).map((a) => (
                <button key={a} type="button" onClick={() => setAspectRatio(a)} className={pillClass(aspectRatio === a)}>
                  {a === "video" ? "Landscape" : a}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Shape</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SHAPES.map((s) => (
                <button key={s} type="button" onClick={() => setShape(s)} className={pillClass(shape === s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">Spacing</span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SPACINGS.map((sp) => (
                <button key={sp} type="button" onClick={() => setSpacing(sp)} className={pillClass(spacing === sp, true)}>
                  {sp}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div
        onWheel={handleStageWheel}
        className="relative w-full min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] flex flex-col items-center justify-between gap-4 px-5 py-6 sm:px-10 sm:py-8 overflow-hidden bg-background"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.14) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 w-full flex-1 flex items-center justify-center min-h-[300px] sm:min-h-[380px]">
          <PuzzleVideoInner
            src="/videos/video.mp4"
            rows={4}
            cols={4}
            variant={variant}
            aspectRatio={aspectRatio}
            color={previewColor}
            theme={theme}
            shape={shape}
            spacing={spacing}
            scatter={scatterValue}
            className={
              aspectRatio === "portrait"
                ? "max-w-[200px] sm:max-w-[220px]"
                : aspectRatio === "square"
                  ? "max-w-[280px] sm:max-w-[340px]"
                  : "max-w-3xl"
            }
          />
        </div>

        {/* Interactive Assemble / Scatter HUD bar */}
        <div
          className="relative z-30 w-full max-w-md flex items-center gap-3 px-3 py-2 rounded-xl border"
          style={{
            backgroundColor: "hsl(var(--background) / 0.88)",
            borderColor: "hsl(var(--border))",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
          }}
        >
          <button
            type="button"
            onClick={() => setScatterValue(scatterValue > 0.05 ? 0 : 0.72)}
            className="px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider font-medium rounded-lg border border-border transition-colors whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: scatterValue <= 0.05 ? "hsl(var(--muted))" : "hsl(var(--foreground))",
              color: scatterValue <= 0.05 ? "hsl(var(--foreground))" : "hsl(var(--background))",
            }}
          >
            {scatterValue > 0.05 ? "Assemble" : "Scatter"}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={scatterValue}
            onChange={(e) => setScatterValue(Number(e.target.value))}
            aria-label="Puzzle scatter progress"
            className="flex-1 accent-foreground cursor-pointer"
          />

          <span className="font-mono text-[11px] tabular-nums text-muted-foreground w-10 text-right">
            {pctAssembled}%
          </span>
        </div>
      </div>
    </PreviewContainer>
  );
}

/* ─────────────────────────── 16. Icon Cloud (Real 3D Canvas Fibonacci Sphere) ─────────────────────────── */

const CLOUD_BADGES = [
  "TS", "JS", "RX", "NX", "TW", "FM", "UI", "3D",
  "CSS", "API", "CLI", "GIT", "SVG", "SQL", "DX", "A11Y",
  "RST", "VIT", "RAD", "OPT",
];

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function IconCloudDemo() {
  return (
    <ProDemoShell title="Icon Cloud" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shape, spacing }) => (
        <IconCloudInner
          accentHex={colorStyle.hex}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shape={shape}
          spacing={spacing}
        />
      )}
    </ProDemoShell>
  );
}

function IconCloudInner({
  accentHex,
  surfaceClass,
  halftoneStyle,
  shape,
  spacing,
}: {
  accentHex: string;
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shape: "default" | "square" | "rounded" | "sharp";
  spacing: "default" | "2x" | "4x" | "6x" | "8x";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotRef = useRef({ x: 0.15, y: 0.25 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const mouseRef = useRef({ x: 200, y: 200, inside: false });
  const targetRef = useRef<{
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    startTime: number;
    duration: number;
  } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const canvasSize =
    spacing === "2x" ? 260 : spacing === "4x" ? 310 : spacing === "6x" ? 360 : spacing === "8x" ? 410 : 340;
  const sphereRadius = (canvasSize / 2) * 0.72;
  const badgeSize = Math.max(28, Math.min(44, Math.round(canvasSize * 0.11)));

  // Fibonacci sphere distribution matching the real futureui-pro IconCloud
  const points = useMemo(() => {
    const n = CLOUD_BADGES.length;
    const offset = 2 / n;
    const increment = Math.PI * (3 - Math.sqrt(5));
    return CLOUD_BADGES.map((label, i) => {
      const y = i * offset - 1 + offset / 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = i * increment;
      return {
        label,
        x: Math.cos(phi) * r * sphereRadius,
        y: y * sphereRadius,
        z: Math.sin(phi) * r * sphereRadius,
      };
    });
  }, [sphereRadius]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const drawBadge = (x: number, y: number, size: number) => {
      ctx.beginPath();
      if (shape === "square") {
        ctx.rect(x - size / 2, y - size / 2, size, size);
      } else if (shape === "sharp" && ctx.roundRect) {
        ctx.roundRect(x - size / 2, y - size / 2, size, size, 4);
      } else if (shape === "rounded" && ctx.roundRect) {
        ctx.roundRect(x - size / 2, y - size / 2, size, size, size * 0.28);
      } else {
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      }
      ctx.closePath();
    };

    const render = () => {
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, canvasSize, canvasSize);

      if (targetRef.current) {
        const t = targetRef.current;
        const p = Math.min(1, (performance.now() - t.startTime) / t.duration);
        const eased = easeOutCubic(p);
        rotRef.current.x = t.startX + (t.endX - t.startX) * eased;
        rotRef.current.y = t.startY + (t.endY - t.startY) * eased;
        if (p >= 1) targetRef.current = null;
      } else if (!dragRef.current.active) {
        const cx = canvasSize / 2;
        const cy = canvasSize / 2;
        const dx = mouseRef.current.inside ? (mouseRef.current.x - cx) / cx : 0.35;
        const dy = mouseRef.current.inside ? (mouseRef.current.y - cy) / cy : 0.12;
        rotRef.current.y += dx * 0.012;
        rotRef.current.x += dy * 0.008;
      }

      const cosX = Math.cos(rotRef.current.x);
      const sinX = Math.sin(rotRef.current.x);
      const cosY = Math.cos(rotRef.current.y);
      const sinY = Math.sin(rotRef.current.y);

      const projected = points
        .map((pt) => {
          const rx = pt.x * cosY - pt.z * sinY;
          const rz = pt.x * sinY + pt.z * cosY;
          const ry = pt.y * cosX - rz * sinX;
          const fz = pt.y * sinX + rz * cosX;
          const scale = Math.max(0.45, Math.min(1.15, (fz + sphereRadius * 2.1) / (sphereRadius * 2.8)));
          const alpha = Math.max(0.25, Math.min(1, (fz + sphereRadius * 1.4) / (sphereRadius * 2.3)));
          return {
            label: pt.label,
            sx: canvasSize / 2 + rx,
            sy: canvasSize / 2 + ry,
            z: fz,
            scale,
            alpha,
          };
        })
        .sort((a, b) => a.z - b.z);

      for (const p of projected) {
        const sz = badgeSize * p.scale;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        drawBadge(p.sx, p.sy, sz);
        ctx.fillStyle = isDark ? "rgba(255,255,255,0.08)" : "rgba(15,15,20,0.06)";
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = p.label === selected ? accentHex : isDark ? "rgba(255,255,255,0.22)" : "rgba(15,15,20,0.18)";
        ctx.stroke();

        ctx.fillStyle = p.label === selected ? accentHex : isDark ? "#f4f4f5" : "#09090b";
        ctx.font = `600 ${Math.max(9, Math.round(sz * 0.3))}px ui-monospace, SFMono-Regular, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.label, p.sx, p.sy);
        ctx.restore();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [points, canvasSize, sphereRadius, badgeSize, shape, accentHex, selected]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const cosX = Math.cos(rotRef.current.x);
    const sinX = Math.sin(rotRef.current.x);
    const cosY = Math.cos(rotRef.current.y);
    const sinY = Math.sin(rotRef.current.y);

    for (const pt of points) {
      const rx = pt.x * cosY - pt.z * sinY;
      const rz = pt.x * sinY + pt.z * cosY;
      const ry = pt.y * cosX - rz * sinX;
      const sx = canvasSize / 2 + rx;
      const sy = canvasSize / 2 + ry;
      if (Math.hypot(mx - sx, my - sy) < badgeSize * 0.65) {
        setSelected(pt.label);
        const targetY = -Math.atan2(pt.x, pt.z);
        const targetX = Math.atan2(pt.y, Math.hypot(pt.x, pt.z));
        targetRef.current = {
          startX: rotRef.current.x,
          startY: rotRef.current.y,
          endX: targetX,
          endY: targetY,
          startTime: performance.now(),
          duration: 750,
        };
        break;
      }
    }
  };

  return (
    <div style={halftoneStyle} className={cn("mx-auto flex w-full max-w-lg flex-col items-center gap-3", surfaceClass)}>
      <canvas
        ref={canvasRef}
        width={canvasSize}
        height={canvasSize}
        onClick={handleClick}
        onPointerDown={(e) => {
          dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
          targetRef.current = null;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, inside: true };
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          rotRef.current.y += dx * 0.008;
          rotRef.current.x += dy * 0.008;
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          mouseRef.current.inside = false;
          dragRef.current.active = false;
        }}
        className="cursor-grab active:cursor-grabbing max-w-full h-auto touch-none"
      />
      <p className="font-mono text-[11px] text-muted-foreground">
        {selected ? `Focused: ${selected} · ` : ""}Drag to spin · Move cursor to tilt · Click a badge to focus
      </p>
    </div>
  );
}
