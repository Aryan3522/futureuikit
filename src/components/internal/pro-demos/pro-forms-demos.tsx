"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Delete,
  Divide,
  Equal,
  Filter,
  Minus,
  Percent,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import {
  ProDemoShell,
  type DemoColor,
  type DemoShape,
  type DemoSpacing,
  type DemoTheme,
  type DemoVariant,
} from "./demo-shell";
import { cn } from "@/lib/utils";

/* ─────────────────────────── 7. Calculator ─────────────────────────── */

interface CalcColorTokens {
  text: string;
  solidBg: string;
  border: string;
  softBg: string;
  softBorder: string;
  accentDot: string;
}

const CALC_COLOR_MAP: Record<DemoColor, CalcColorTokens> = {
  default: {
    text: "text-foreground",
    solidBg: "bg-foreground text-background",
    border: "border-border",
    softBg: "bg-foreground/8 dark:bg-foreground/12",
    softBorder: "border-foreground/25",
    accentDot: "bg-foreground",
  },
  blue: {
    text: "text-blue-600 dark:text-blue-400",
    solidBg: "bg-blue-600 text-white",
    border: "border-blue-600/45 dark:border-blue-400/45",
    softBg: "bg-blue-600/10 dark:bg-blue-500/16",
    softBorder: "border-blue-600/30 dark:border-blue-400/30",
    accentDot: "bg-blue-600 dark:bg-blue-400",
  },
  emerald: {
    text: "text-emerald-600 dark:text-emerald-400",
    solidBg: "bg-emerald-600 text-white",
    border: "border-emerald-600/45 dark:border-emerald-400/45",
    softBg: "bg-emerald-500/10 dark:bg-emerald-500/16",
    softBorder: "border-emerald-500/30 dark:border-emerald-400/30",
    accentDot: "bg-emerald-500 dark:bg-emerald-400",
  },
  rose: {
    text: "text-rose-600 dark:text-rose-400",
    solidBg: "bg-rose-600 text-white",
    border: "border-rose-500/45 dark:border-rose-400/45",
    softBg: "bg-rose-500/10 dark:bg-rose-500/16",
    softBorder: "border-rose-500/30 dark:border-rose-400/30",
    accentDot: "bg-rose-500 dark:bg-rose-400",
  },
  amber: {
    text: "text-amber-700 dark:text-amber-400",
    solidBg: "bg-amber-600 text-white",
    border: "border-amber-500/50 dark:border-amber-400/45",
    softBg: "bg-amber-500/12 dark:bg-amber-500/16",
    softBorder: "border-amber-500/35 dark:border-amber-400/30",
    accentDot: "bg-amber-500 dark:bg-amber-400",
  },
  violet: {
    text: "text-violet-600 dark:text-violet-400",
    solidBg: "bg-violet-600 text-white",
    border: "border-violet-600/45 dark:border-violet-400/45",
    softBg: "bg-violet-600/10 dark:bg-violet-500/18",
    softBorder: "border-violet-600/30 dark:border-violet-400/30",
    accentDot: "bg-violet-600 dark:bg-violet-400",
  },
  indigo: {
    text: "text-indigo-600 dark:text-indigo-400",
    solidBg: "bg-indigo-600 text-white",
    border: "border-indigo-600/45 dark:border-indigo-400/45",
    softBg: "bg-indigo-600/10 dark:bg-indigo-500/18",
    softBorder: "border-indigo-600/30 dark:border-indigo-400/30",
    accentDot: "bg-indigo-600 dark:bg-indigo-400",
  },
  sky: {
    text: "text-sky-600 dark:text-sky-400",
    solidBg: "bg-sky-600 text-white",
    border: "border-sky-500/45 dark:border-sky-400/45",
    softBg: "bg-sky-500/10 dark:bg-sky-500/16",
    softBorder: "border-sky-500/30 dark:border-sky-400/30",
    accentDot: "bg-sky-500 dark:bg-sky-400",
  },
  slate: {
    text: "text-slate-700 dark:text-slate-300",
    solidBg: "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-950",
    border: "border-slate-500/45 dark:border-slate-400/45",
    softBg: "bg-slate-500/10 dark:bg-slate-400/16",
    softBorder: "border-slate-500/30 dark:border-slate-400/30",
    accentDot: "bg-slate-600 dark:bg-slate-300",
  },
  orange: {
    text: "text-orange-600 dark:text-orange-400",
    solidBg: "bg-orange-600 text-white",
    border: "border-orange-500/48 dark:border-orange-400/45",
    softBg: "bg-orange-500/10 dark:bg-orange-500/16",
    softBorder: "border-orange-500/30 dark:border-orange-400/30",
    accentDot: "bg-orange-500 dark:bg-orange-400",
  },
};

const CALC_SHAPE_MAP: Record<DemoShape, { shell: string; display: string; key: string }> = {
  default: { shell: "rounded-3xl", display: "rounded-2xl", key: "rounded-xl" },
  square: { shell: "rounded-none", display: "rounded-none", key: "rounded-none" },
  rounded: { shell: "rounded-[2rem]", display: "rounded-2xl", key: "rounded-full" },
  sharp: { shell: "rounded-md", display: "rounded", key: "rounded" },
};

const CALC_SPACING_MAP: Record<DemoSpacing, { shell: string; grid: string; keyH: string; displayPad: string }> = {
  default: { shell: "p-4 sm:p-5 gap-4", grid: "gap-2", keyH: "h-12 sm:h-13", displayPad: "px-4 py-3.5" },
  "2x": { shell: "p-3 gap-2.5", grid: "gap-1.5", keyH: "h-11", displayPad: "px-3 py-2.5" },
  "4x": { shell: "p-4 sm:p-5 gap-4", grid: "gap-2", keyH: "h-12 sm:h-13", displayPad: "px-4 py-3.5" },
  "6x": { shell: "p-5 sm:p-6 gap-5", grid: "gap-2.5", keyH: "h-13 sm:h-14", displayPad: "px-5 py-4" },
  "8x": { shell: "p-6 sm:p-7 gap-6", grid: "gap-3", keyH: "h-14 sm:h-15", displayPad: "px-5 py-5" },
};

const CALC_COMPACT_SPACING_MAP: Record<DemoSpacing, { shell: string; grid: string; keyH: string; displayPad: string }> = {
  default: { shell: "p-2.5 gap-2", grid: "gap-1.5", keyH: "h-8 sm:h-9", displayPad: "px-2.5 py-2" },
  "2x": { shell: "p-2 gap-1.5", grid: "gap-1", keyH: "h-7.5", displayPad: "px-2 py-1.5" },
  "4x": { shell: "p-2.5 gap-2", grid: "gap-1.5", keyH: "h-8 sm:h-9", displayPad: "px-2.5 py-2" },
  "6x": { shell: "p-3 gap-2.5", grid: "gap-1.5", keyH: "h-9 sm:h-10", displayPad: "px-3 py-2.5" },
  "8x": { shell: "p-3.5 gap-3", grid: "gap-2", keyH: "h-10 sm:h-11", displayPad: "px-3.5 py-3" },
};

function formatCalcResult(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  const rounded = parseFloat(value.toPrecision(12));
  const str = String(rounded);
  return str.length > 14 ? rounded.toExponential(6) : str;
}

function calcOpSymbol(op: string): string {
  switch (op) {
    case "/":
      return "÷";
    case "*":
      return "×";
    case "-":
      return "−";
    default:
      return op;
  }
}

function computeCalcValue(prev: number, next: number, op: string): number {
  switch (op) {
    case "+":
      return prev + next;
    case "-":
      return prev - next;
    case "*":
      return prev * next;
    case "/":
      return next === 0 ? NaN : prev / next;
    default:
      return next;
  }
}

type CalcKeyKind = "digit" | "op" | "func" | "equal";

function CalcKeyButton({
  children,
  onClick,
  ariaLabel,
  kind = "digit",
  active = false,
  compact,
  theme,
  variant,
  color,
  tokens,
  keyShape,
  keyHeight,
  reducedMotion,
}: {
  children: React.ReactNode;
  onClick: () => void;
  ariaLabel?: string;
  kind?: CalcKeyKind;
  active?: boolean;
  compact: boolean;
  theme: DemoTheme;
  variant: DemoVariant;
  color: DemoColor;
  tokens: CalcColorTokens;
  keyShape: string;
  keyHeight: string;
  reducedMotion: boolean;
}) {
  const isOutline = variant === "outline";
  const isGhost = variant === "ghost";
  const isLink = variant === "link";
  const isSolid = variant === "solid";

  const base = cn(
    "relative flex items-center justify-center select-none cursor-pointer outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
    "transition-[background-color,color,border-color,opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
    compact ? "text-xs sm:text-[13px]" : "text-[15px] sm:text-base",
    "tabular-nums",
    keyShape,
    keyHeight,
    theme === "brutal" && "font-mono font-bold",
    theme === "futuristic" && "font-mono font-medium",
    theme === "halftone" && "font-serif font-semibold italic",
    theme === "clean" && (compact ? "font-light text-sm" : "font-light text-lg"),
    (theme === "default" || theme === "modern") && "font-medium"
  );

  let look = "";

  if (isLink) {
    look = cn(
      "bg-transparent border border-transparent hover:underline underline-offset-4",
      kind === "equal" || active
        ? cn("font-semibold", tokens.text)
        : kind === "func"
          ? "text-muted-foreground hover:text-foreground"
          : "text-foreground"
    );
  } else if (isGhost) {
    if (kind === "equal") {
      look = cn(tokens.softBg, tokens.text, "border border-transparent hover:opacity-85");
    } else if (kind === "op") {
      look = active
        ? cn(tokens.solidBg, "border border-transparent")
        : cn(color !== "default" ? tokens.text : "text-foreground", "border border-transparent hover:bg-muted");
    } else if (kind === "func") {
      look = "text-muted-foreground border border-transparent hover:bg-muted/70 hover:text-foreground";
    } else {
      look = "text-foreground border border-transparent hover:bg-muted/60";
    }
  } else if (isOutline) {
    if (kind === "equal") {
      look = cn("bg-transparent border-2", tokens.border, tokens.text, "hover:bg-muted/40");
    } else if (kind === "op") {
      look = active
        ? cn(tokens.softBg, "border", tokens.border, tokens.text)
        : cn("bg-transparent border border-border", color !== "default" ? tokens.text : "text-foreground", "hover:bg-muted/50");
    } else if (kind === "func") {
      look = "bg-transparent border border-border/60 text-muted-foreground hover:bg-muted/40 hover:text-foreground";
    } else {
      look = "bg-transparent border border-border/50 text-foreground hover:bg-muted/40 hover:border-border";
    }
  } else if (isSolid) {
    if (theme === "brutal") {
      if (kind === "equal") {
        look = cn(tokens.solidBg, "border-2", color === "default" ? "border-foreground" : tokens.border, "hover:opacity-90");
      } else if (kind === "op") {
        look = active
          ? cn(tokens.solidBg, "border-2 border-foreground")
          : cn(tokens.softBg, "border-2 border-foreground text-foreground hover:opacity-85");
      } else if (kind === "func") {
        look = "bg-muted border-2 border-foreground text-foreground hover:bg-muted/75";
      } else {
        look = "bg-card border-2 border-foreground text-foreground hover:bg-muted/45";
      }
    } else if (theme === "halftone") {
      if (kind === "equal") {
        look = cn(tokens.solidBg, "border-2 border-dashed border-transparent hover:opacity-90");
      } else if (kind === "op") {
        look = active
          ? cn(tokens.solidBg, "border-2 border-dashed border-transparent")
          : cn(tokens.softBg, "border-2 border-dashed", tokens.border, tokens.text, "hover:opacity-85");
      } else if (kind === "func") {
        look = "bg-muted/60 border-2 border-dashed border-border text-muted-foreground hover:text-foreground hover:bg-muted";
      } else {
        look = "bg-card border-2 border-dashed border-border text-foreground hover:bg-muted/50";
      }
    } else if (theme === "clean") {
      if (kind === "equal") {
        look = cn(tokens.softBg, tokens.text, "border border-border/60 hover:opacity-85");
      } else if (kind === "op") {
        look = active
          ? cn(tokens.solidBg, "border border-transparent")
          : cn(tokens.text, "bg-transparent border border-transparent hover:bg-muted/50");
      } else if (kind === "func") {
        look = "bg-transparent border border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40";
      } else {
        look = "bg-transparent border border-transparent text-foreground hover:bg-muted/45";
      }
    } else if (theme === "futuristic") {
      if (kind === "equal") {
        look = cn(tokens.solidBg, "border border-transparent hover:opacity-90");
      } else if (kind === "op") {
        look = active
          ? cn(tokens.solidBg, "border", tokens.border)
          : cn(tokens.softBg, "border", tokens.softBorder, tokens.text, "hover:opacity-85");
      } else if (kind === "func") {
        look = "bg-muted/35 border border-border/70 text-muted-foreground hover:text-foreground hover:border-foreground/30";
      } else {
        look = "bg-card border border-border/60 text-foreground hover:bg-muted/45 hover:border-foreground/25";
      }
    } else if (theme === "modern") {
      if (kind === "equal") {
        look = cn(tokens.solidBg, "border border-transparent hover:opacity-90");
      } else if (kind === "op") {
        look = active
          ? cn(tokens.solidBg, "border border-transparent")
          : cn(tokens.softBg, tokens.text, "border border-border/40 hover:opacity-85");
      } else if (kind === "func") {
        look = "bg-muted/60 border border-border/40 text-muted-foreground hover:bg-muted hover:text-foreground";
      } else {
        look = "bg-foreground/[0.045] dark:bg-white/[0.06] border border-border/40 text-foreground hover:bg-foreground/[0.09] dark:hover:bg-white/[0.1]";
      }
    } else {
      if (kind === "equal") {
        look = cn(tokens.solidBg, "border border-transparent hover:opacity-90");
      } else if (kind === "op") {
        look = active
          ? cn(tokens.solidBg, "border border-transparent")
          : cn(
              color !== "default"
                ? cn(tokens.softBg, tokens.text, "border", tokens.softBorder)
                : "bg-muted text-foreground border border-border/70",
              "hover:opacity-85"
            );
      } else if (kind === "func") {
        look = "bg-muted/65 border border-border/55 text-muted-foreground hover:bg-muted hover:text-foreground";
      } else {
        look = "bg-background border border-border/70 text-foreground hover:bg-muted/50";
      }
    }
  }

  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={kind === "op" ? active : undefined}
      whileTap={reducedMotion ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.08 }}
      onClick={onClick}
      className={cn(base, look)}
    >
      {children}
    </motion.button>
  );
}

export function CalculatorDemo() {
  return (
    <ProDemoShell title="Calculator" layouts={["default", "compact"]}>
      {({ color, variant, theme, shape, spacing, layout }) => (
        <CalculatorInner
          color={color}
          variant={variant}
          theme={theme}
          shape={shape}
          spacing={spacing}
          compact={layout === "compact"}
        />
      )}
    </ProDemoShell>
  );
}

function CalculatorInner({
  color,
  variant,
  theme,
  shape,
  spacing,
  compact,
}: {
  color: DemoColor;
  variant: DemoVariant;
  theme: DemoTheme;
  shape: DemoShape;
  spacing: DemoSpacing;
  compact: boolean;
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [display, setDisplay] = useState("0");
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const tokens = CALC_COLOR_MAP[color] ?? CALC_COLOR_MAP.default;
  const shapes = CALC_SHAPE_MAP[shape] ?? CALC_SHAPE_MAP.default;
  const space = (compact ? CALC_COMPACT_SPACING_MAP[spacing] : CALC_SPACING_MAP[spacing]) ?? CALC_SPACING_MAP.default;

  const isGhost = variant === "ghost";
  const isOutline = variant === "outline";
  const isLink = variant === "link";

  const clearAll = useCallback(() => {
    setDisplay("0");
    setPrevValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  }, []);

  const inputDigit = useCallback(
    (digit: string) => {
      if (display === "Error") {
        setDisplay(digit);
        setWaitingForOperand(false);
        return;
      }
      if (waitingForOperand) {
        setDisplay(digit);
        setWaitingForOperand(false);
      } else if (display.length < 14) {
        setDisplay(display === "0" ? digit : display + digit);
      }
    },
    [display, waitingForOperand]
  );

  const inputDot = useCallback(() => {
    if (display === "Error" || waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  }, [display, waitingForOperand]);

  const performOperation = useCallback(
    (nextOp: string) => {
      if (display === "Error") return;
      const inputValue = parseFloat(display);

      if (prevValue === null) {
        setPrevValue(inputValue);
      } else if (operation && !waitingForOperand) {
        const next = computeCalcValue(prevValue, inputValue, operation);
        const formatted = formatCalcResult(next);
        setDisplay(formatted);
        setPrevValue(Number.isFinite(next) ? next : null);
        if (!Number.isFinite(next)) {
          setOperation(null);
          setWaitingForOperand(true);
          return;
        }
      }

      setWaitingForOperand(true);
      setOperation(nextOp);
    },
    [display, prevValue, operation, waitingForOperand]
  );

  const handleEquals = useCallback(() => {
    if (display === "Error" || prevValue === null || !operation) return;
    const inputValue = parseFloat(display);
    const next = computeCalcValue(prevValue, inputValue, operation);
    setDisplay(formatCalcResult(next));
    setPrevValue(null);
    setOperation(null);
    setWaitingForOperand(true);
  }, [display, prevValue, operation]);

  const toggleSign = useCallback(() => {
    if (display === "Error" || display === "0") return;
    setDisplay(formatCalcResult(parseFloat(display) * -1));
  }, [display]);

  const inputPercent = useCallback(() => {
    if (display === "Error") return;
    setDisplay(formatCalcResult(parseFloat(display) / 100));
  }, [display]);

  const deleteLast = useCallback(() => {
    if (display === "Error" || waitingForOperand) {
      setDisplay("0");
      setWaitingForOperand(false);
      return;
    }
    if (display.length > 1) {
      const next = display.slice(0, -1);
      setDisplay(next === "-" ? "0" : next);
    } else {
      setDisplay("0");
    }
  }, [display, waitingForOperand]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        inputDigit(e.key);
      } else if (e.key === ".") {
        e.preventDefault();
        inputDot();
      } else if (e.key === "+" || e.key === "-" || e.key === "*" || e.key === "/") {
        e.preventDefault();
        performOperation(e.key);
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        handleEquals();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        deleteLast();
      } else if (e.key === "Escape") {
        e.preventDefault();
        clearAll();
      } else if (e.key === "%") {
        e.preventDefault();
        inputPercent();
      }
    },
    [inputDigit, inputDot, performOperation, handleEquals, deleteLast, clearAll, inputPercent]
  );

  const shellStyles = (() => {
    const noFrame = isGhost || isLink;
    const surface = isOutline || noFrame ? "bg-transparent" : "bg-card";

    switch (theme) {
      case "modern":
        return cn(
          noFrame || isOutline ? "bg-transparent" : "bg-white/75 dark:bg-zinc-950/70 backdrop-blur-2xl backdrop-saturate-150",
          noFrame ? "border border-transparent" : "border",
          !noFrame && (color !== "default" ? tokens.border : "border-border/80")
        );
      case "brutal":
        return cn(
          surface,
          noFrame ? "border-4 border-transparent" : "border-4",
          !noFrame && (color !== "default" ? tokens.border : "border-foreground")
        );
      case "futuristic":
        return cn(
          surface,
          noFrame ? "border border-transparent" : "border",
          !noFrame && (color !== "default" ? tokens.border : "border-foreground/25")
        );
      case "halftone":
        return cn(
          surface,
          "bg-[radial-gradient(hsl(var(--foreground)/0.08)_1px,transparent_1px)] [background-size:12px_12px]",
          noFrame ? "border-2 border-dashed border-transparent" : "border-2 border-dashed",
          !noFrame && (color !== "default" ? tokens.border : "border-border")
        );
      case "clean":
        return cn(surface, noFrame ? "border border-transparent" : "border border-border/50");
      case "default":
      default:
        return cn(
          surface,
          noFrame ? "border border-transparent" : "border",
          !noFrame && (color !== "default" ? tokens.border : "border-border")
        );
    }
  })();

  const displayPlateStyles = (() => {
    if (isGhost || isLink) return "bg-transparent border border-transparent";
    switch (theme) {
      case "brutal":
        return cn(
          "bg-background border-b-4 rounded-none px-1 pb-2.5 pt-1.5",
          color !== "default" ? tokens.border : "border-foreground"
        );
      case "halftone":
        return cn("bg-background/90 border-2 border-dashed", color !== "default" ? tokens.border : "border-border");
      case "clean":
        return "bg-transparent border-b border-border/60 rounded-none px-1 pb-2.5 pt-1.5";
      case "futuristic":
        return cn("bg-muted/30 border", color !== "default" ? tokens.softBorder : "border-border/80");
      case "modern":
        return cn("bg-foreground/[0.03] dark:bg-white/[0.04] border", color !== "default" ? tokens.softBorder : "border-border/50");
      default:
        return cn("bg-muted/35 border", color !== "default" ? tokens.softBorder : "border-border/60");
    }
  })();

  const displaySizeClass = compact
    ? display.length > 11
      ? "text-lg"
      : display.length > 8
        ? "text-xl"
        : "text-2xl"
    : display.length > 11
      ? "text-2xl sm:text-[1.75rem]"
      : display.length > 8
        ? "text-3xl sm:text-[2.125rem]"
        : "text-4xl sm:text-[2.75rem]";

  const displayFontClass = cn(
    "tabular-nums leading-none tracking-tight whitespace-nowrap overflow-hidden text-ellipsis w-full text-right transition-[font-size,color] duration-150",
    displaySizeClass,
    theme === "brutal" && "font-mono font-black",
    theme === "futuristic" && "font-mono font-semibold tracking-wider",
    theme === "halftone" && "font-serif font-bold italic",
    theme === "clean" && "font-extralight",
    theme === "modern" && "font-light",
    theme === "default" && "font-medium",
    color !== "default" ? tokens.text : "text-foreground"
  );

  const iconClass = compact ? "w-3.5 h-3.5" : "w-4 h-4";

  const sharedKeyProps = {
    compact,
    theme,
    variant,
    color,
    tokens,
    keyShape: shapes.key,
    keyHeight: space.keyH,
    reducedMotion: prefersReducedMotion,
  };

  return (
    <div
      role="application"
      aria-label="Calculator"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative w-full mx-auto flex flex-col outline-none",
        compact ? "max-w-[236px]" : "max-w-[336px] sm:max-w-[356px]",
        "transition-[max-width,border-color,background-color,border-radius,padding] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        shellStyles,
        shapes.shell,
        space.shell
      )}
    >
      {theme === "modern" && !isGhost && !isLink && (
        <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-foreground/15 dark:via-white/25 to-transparent" />
      )}

      {/* Display Plate */}
      <div
        className={cn(
          "relative flex flex-col items-end justify-between w-full overflow-hidden",
          compact ? "min-h-[68px]" : "min-h-[104px]",
          theme !== "brutal" && theme !== "clean" && shapes.display,
          theme !== "brutal" && theme !== "clean" && space.displayPad,
          displayPlateStyles
        )}
      >
        <div className={cn("flex w-full items-center justify-between gap-2", compact ? "min-h-[14px]" : "min-h-[18px]")}>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.14em] text-muted-foreground/80",
              compact ? "text-[9px]" : "text-[10px]"
            )}
          >
            <span className={cn("rounded-full", compact ? "h-1 w-1" : "h-1.5 w-1.5", tokens.accentDot)} />
            {theme === "futuristic" ? "CALC.OS" : theme === "brutal" ? "CALC" : compact ? "Mini" : "Standard"}
          </span>
          <span
            className={cn(
              "font-mono tabular-nums tracking-wide",
              compact ? "text-[10px]" : "text-xs",
              color !== "default" ? tokens.text : "text-muted-foreground"
            )}
          >
            {prevValue !== null && operation ? `${formatCalcResult(prevValue)} ${calcOpSymbol(operation)}` : "\u00A0"}
          </span>
        </div>

        <motion.div
          key={display}
          initial={prefersReducedMotion ? false : { opacity: 0.72, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.12, ease: [0.23, 1, 0.32, 1] }}
          className={displayFontClass}
          aria-live="polite"
        >
          {display}
        </motion.div>
      </div>

      {/* 4x5 Keypad */}
      <div className={cn("grid grid-cols-4 relative z-10", space.grid)}>
        <CalcKeyButton {...sharedKeyProps} kind="func" ariaLabel="Clear" onClick={clearAll}>
          <RotateCcw className={iconClass} />
        </CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} kind="func" ariaLabel="Toggle sign" onClick={toggleSign}>
          +/−
        </CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} kind="func" ariaLabel="Percent" onClick={inputPercent}>
          <Percent className={iconClass} />
        </CalcKeyButton>
        <CalcKeyButton
          {...sharedKeyProps}
          kind="op"
          active={operation === "/" && waitingForOperand}
          ariaLabel="Divide"
          onClick={() => performOperation("/")}
        >
          <Divide className={iconClass} />
        </CalcKeyButton>

        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("7")}>7</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("8")}>8</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("9")}>9</CalcKeyButton>
        <CalcKeyButton
          {...sharedKeyProps}
          kind="op"
          active={operation === "*" && waitingForOperand}
          ariaLabel="Multiply"
          onClick={() => performOperation("*")}
        >
          <X className={iconClass} />
        </CalcKeyButton>

        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("4")}>4</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("5")}>5</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("6")}>6</CalcKeyButton>
        <CalcKeyButton
          {...sharedKeyProps}
          kind="op"
          active={operation === "-" && waitingForOperand}
          ariaLabel="Subtract"
          onClick={() => performOperation("-")}
        >
          <Minus className={iconClass} />
        </CalcKeyButton>

        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("1")}>1</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("2")}>2</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("3")}>3</CalcKeyButton>
        <CalcKeyButton
          {...sharedKeyProps}
          kind="op"
          active={operation === "+" && waitingForOperand}
          ariaLabel="Add"
          onClick={() => performOperation("+")}
        >
          <Plus className={iconClass} />
        </CalcKeyButton>

        <CalcKeyButton {...sharedKeyProps} onClick={() => inputDigit("0")}>0</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} ariaLabel="Decimal point" onClick={inputDot}>.</CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} kind="func" ariaLabel="Delete last digit" onClick={deleteLast}>
          <Delete className={iconClass} />
        </CalcKeyButton>
        <CalcKeyButton {...sharedKeyProps} kind="equal" ariaLabel="Equals" onClick={handleEquals}>
          <Equal className={iconClass} />
        </CalcKeyButton>
      </div>
    </div>
  );
}

/* ─────────────────────────── 8. Dynamic Form ─────────────────────────── */

export function DynamicFormDemo() {
  return (
    <ProDemoShell title="Dynamic Form" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass, layout }) => (
        <DynamicFormInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
          layout={layout}
        />
      )}
    </ProDemoShell>
  );
}

function DynamicFormInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
  layout,
}: {
  colorStyle: { bgSolid: string; text: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
  layout: string;
}) {
  const [name, setName] = useState("");
  const [plan, setPlan] = useState("Pro");
  const [updates, setUpdates] = useState(true);
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <form
      style={halftoneStyle}
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSubmitted(JSON.stringify({ name: name.trim(), plan, updates }, null, 2));
      }}
      className={cn("mx-auto w-full space-y-4", layout === "compact" ? "max-w-sm" : "max-w-lg", surfaceClass)}
    >
      <div className="space-y-1">
        <label className="text-xs font-medium text-foreground">Workspace Name</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Acme Studio"
          className={cn("w-full h-9 border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring", shapeClass)}
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-medium text-foreground">Plan Tier</label>
        <select
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          className={cn("w-full h-9 border border-border bg-background px-3 text-xs text-foreground focus:outline-none", shapeClass)}
        >
          <option>Free</option>
          <option>Pro</option>
          <option>Enterprise</option>
        </select>
      </div>
      <label className="flex items-center justify-between gap-2 text-xs text-foreground cursor-pointer">
        <span>Receive release notifications</span>
        <input type="checkbox" checked={updates} onChange={(e) => setUpdates(e.target.checked)} className="h-4 w-4 accent-primary" />
      </label>
      <button type="submit" className={cn("w-full h-9 text-xs font-medium cursor-pointer", shapeClass, colorStyle.bgSolid)}>
        Submit Schema Form
      </button>
      {submitted && (
        <pre className="rounded-lg border border-border bg-muted/40 p-3 font-mono text-[11px] text-foreground overflow-x-auto">
          {submitted}
        </pre>
      )}
    </form>
  );
}

/* ─────────────────────────── 9. Form Builder ─────────────────────────── */

type BuilderFieldType = "text" | "email" | "number" | "textarea" | "select" | "checkbox";

interface BuilderField {
  id: string;
  name: string;
  label: string;
  type: BuilderFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
}

const INITIAL_BUILDER_FIELDS: BuilderField[] = [
  { id: "f1", name: "fullName", label: "Full Name", type: "text", required: true, placeholder: "Aryan Hooda" },
  { id: "f2", name: "email", label: "Work Email", type: "email", required: true, placeholder: "name@company.com" },
  { id: "f3", name: "role", label: "Role", type: "select", required: false, options: ["Developer", "Designer", "Founder", "PM"] },
];

const BUILDER_PALETTE: Array<Omit<BuilderField, "id">> = [
  { name: "phone", label: "Phone", type: "text", required: false, placeholder: "+91 98765 43210" },
  { name: "company", label: "Company", type: "text", required: false, placeholder: "MendSpire" },
  { name: "teamSize", label: "Team Size", type: "number", required: false, placeholder: "12" },
  { name: "notes", label: "Message", type: "textarea", required: false, placeholder: "Tell us about your project..." },
  { name: "plan", label: "Plan", type: "select", required: false, options: ["Free", "Monthly Pro", "Yearly Pro"] },
  { name: "terms", label: "Accept terms", type: "checkbox", required: true },
];

const BUILDER_SPACING_MAP: Record<DemoSpacing, { gap: string; pad: string; input: string; label: string; btn: string }> = {
  "2x": { gap: "gap-2", pad: "p-2.5", input: "px-2 py-1 text-[11px] min-h-[28px]", label: "text-[10px] mb-0.5", btn: "px-2.5 py-1 text-[11px] h-7" },
  "4x": { gap: "gap-3.5", pad: "p-4", input: "px-3 py-1.5 text-xs min-h-[36px]", label: "text-xs mb-1", btn: "px-4 py-1.5 text-xs h-9" },
  "6x": { gap: "gap-4", pad: "p-5", input: "px-3.5 py-2 text-sm min-h-[42px]", label: "text-[13px] mb-1.5", btn: "px-5 py-2 text-sm h-10" },
  "8x": { gap: "gap-5", pad: "p-6", input: "px-4 py-2.5 text-sm min-h-[46px]", label: "text-sm mb-2", btn: "px-6 py-2.5 text-sm h-11" },
  default: { gap: "gap-3", pad: "p-4", input: "px-3 py-1.5 text-xs min-h-[36px]", label: "text-xs mb-1", btn: "px-4 py-1.5 text-xs h-9" },
};

const BUILDER_COMPACT_SPACING_MAP: Record<DemoSpacing, { gap: string; pad: string; input: string; label: string; btn: string }> = {
  "2x": { gap: "gap-1.5", pad: "p-2", input: "px-2 py-1 text-[11px] min-h-[26px]", label: "text-[10px] mb-0.5", btn: "px-2.5 py-1 text-[11px] h-7" },
  "4x": { gap: "gap-2", pad: "p-2.5", input: "px-2.5 py-1 text-[11px] min-h-[30px]", label: "text-[10px] mb-0.5", btn: "px-3 py-1 text-[11px] h-7.5" },
  "6x": { gap: "gap-2.5", pad: "p-3", input: "px-2.5 py-1.5 text-xs min-h-[32px]", label: "text-[11px] mb-1", btn: "px-3.5 py-1.5 text-xs h-8" },
  "8x": { gap: "gap-3", pad: "p-3.5", input: "px-3 py-1.5 text-xs min-h-[34px]", label: "text-[11px] mb-1", btn: "px-4 py-1.5 text-xs h-8.5" },
  default: { gap: "gap-2", pad: "p-2.5", input: "px-2.5 py-1 text-[11px] min-h-[30px]", label: "text-[10px] mb-0.5", btn: "px-3 py-1 text-[11px] h-7.5" },
};

export function FormBuilderDemo() {
  return (
    <ProDemoShell title="Form Builder" layouts={["default", "compact"]}>
      {({ color, variant, theme, shape, spacing, layout, colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <FormBuilderInner
          color={color}
          variant={variant}
          theme={theme}
          shape={shape}
          spacing={spacing}
          compact={layout === "compact"}
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function FormBuilderInner({
  color,
  variant,
  theme,
  shape,
  spacing,
  compact,
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  color: DemoColor;
  variant: DemoVariant;
  theme: DemoTheme;
  shape: DemoShape;
  spacing: DemoSpacing;
  compact: boolean;
  colorStyle: { bgSolid: string; bgSoft: string; text: string; border: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const nextIdRef = useRef(4);
  const [fields, setFields] = useState<BuilderField[]>(INITIAL_BUILDER_FIELDS);
  const [values, setValues] = useState<Record<string, string | boolean>>({ role: "Developer" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, string | boolean> | null>(null);

  const tokens = CALC_COLOR_MAP[color] ?? CALC_COLOR_MAP.default;
  const sp = (compact ? BUILDER_COMPACT_SPACING_MAP[spacing] : BUILDER_SPACING_MAP[spacing]) ?? BUILDER_SPACING_MAP.default;
  const isGhost = variant === "ghost";
  const isLink = variant === "link";
  const isOutline = variant === "outline";
  const inputShape = shape === "rounded" ? "rounded-xl" : shapeClass;

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    setFields((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const addField = (preset: Omit<BuilderField, "id">) => {
    const id = `f${nextIdRef.current++}`;
    const key = fields.some((f) => f.name === preset.name) ? `${preset.name}_${id}` : preset.name;
    setFields((prev) => [...prev, { ...preset, id, name: key }]);
    setSubmitted(null);
  };

  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    setSubmitted(null);
  };

  const updateField = (id: string, patch: Partial<BuilderField>) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    setSubmitted(null);
  };

  const resetSchema = () => {
    setFields(INITIAL_BUILDER_FIELDS);
    setValues({ role: "Developer" });
    setErrors({});
    setSubmitted(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const payload: Record<string, string | boolean> = {};

    for (const field of fields) {
      const val = values[field.name];
      if (field.type === "checkbox") {
        payload[field.name] = Boolean(val);
        if (field.required && !val) nextErrors[field.name] = "Required";
      } else {
        const str = typeof val === "string" ? val.trim() : "";
        payload[field.name] = str;
        if (field.required && !str) {
          nextErrors[field.name] = "Required";
        } else if (field.type === "email" && str && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
          nextErrors[field.name] = "Invalid email address";
        }
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(payload);
    } else {
      setSubmitted(null);
    }
  };

  const inputBase = cn(
    "w-full min-w-0 outline-none placeholder:text-muted-foreground/60 transition-[border-color,background-color] duration-150",
    "focus-visible:ring-2 focus-visible:ring-ring/25",
    inputShape,
    sp.input,
    isLink
      ? "bg-transparent border-0 border-b border-border rounded-none px-0"
      : isGhost
        ? "bg-muted/40 border border-transparent focus:bg-background"
        : isOutline
          ? "bg-transparent border"
          : "bg-background border",
    theme === "brutal" && !isLink && "border-2 border-foreground font-mono",
    theme === "halftone" && !isLink && "border-dashed border-2",
    theme === "futuristic" && !isLink && "font-mono"
  );

  return (
    <div
      style={halftoneStyle}
      className={cn(
        "mx-auto w-full transition-[max-width,padding,gap] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        compact ? "max-w-md flex flex-col" : "max-w-4xl grid grid-cols-1 md:grid-cols-2",
        sp.gap,
        surfaceClass,
        compact && "p-3"
      )}
    >
      {/* Left / Top: Schema Builder Controls */}
      <div className={cn("min-w-0 flex flex-col", compact ? "space-y-2" : "space-y-3")}>
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-border/60">
          <div className="flex items-center gap-2 min-w-0">
            <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", tokens.accentDot)} />
            <span className={cn("font-mono uppercase tracking-wider text-muted-foreground", compact ? "text-[10px]" : "text-[11px]")}>
              Schema ({fields.length})
            </span>
          </div>
          <button
            type="button"
            onClick={resetSchema}
            className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>

        <div className={cn("flex flex-col", compact ? "gap-1.5" : "gap-2")}>
          {fields.length === 0 ? (
            <div className={cn("border border-dashed border-border text-center text-muted-foreground text-xs py-4", inputShape)}>
              Add a field below to start building.
            </div>
          ) : (
            fields.map((f, idx) => (
              <div
                key={f.id}
                className={cn(
                  "flex items-center gap-1.5 border bg-background transition-colors",
                  theme === "brutal" ? "border-2 border-foreground" : theme === "halftone" ? "border-2 border-dashed border-border" : "border-border/80",
                  inputShape,
                  compact ? "px-2 py-1" : "px-2.5 py-2"
                )}
              >
                <input
                  type="text"
                  value={f.label}
                  onChange={(e) => updateField(f.id, { label: e.target.value })}
                  aria-label="Field label"
                  className={cn(
                    "flex-1 min-w-0 bg-transparent font-medium text-foreground focus:outline-none",
                    compact ? "text-[11px]" : "text-xs"
                  )}
                />
                {!compact && (
                  <select
                    value={f.type}
                    onChange={(e) => updateField(f.id, { type: e.target.value as BuilderFieldType })}
                    aria-label="Field type"
                    className="h-6 rounded border border-border bg-muted/40 px-1.5 font-mono text-[10px] text-muted-foreground focus:outline-none cursor-pointer"
                  >
                    {(["text", "email", "number", "textarea", "select", "checkbox"] as const).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  title="Toggle required"
                  onClick={() => updateField(f.id, { required: !f.required })}
                  className={cn(
                    "px-1.5 h-6 rounded font-mono text-[10px] font-semibold cursor-pointer transition-colors shrink-0",
                    f.required ? colorStyle.bgSolid : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  *
                </button>
                <button
                  type="button"
                  aria-label="Move up"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer shrink-0"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  disabled={idx === fields.length - 1}
                  onClick={() => move(idx, 1)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer shrink-0"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label="Remove field"
                  onClick={() => removeField(f.id)}
                  className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {BUILDER_PALETTE.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => addField(preset)}
              className={cn(
                "inline-flex items-center gap-1 border border-border/80 font-medium cursor-pointer transition-colors hover:opacity-85",
                inputShape,
                colorStyle.bgSoft,
                compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
              )}
            >
              <Plus className="h-2.5 w-2.5" /> {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right / Bottom: Live Validated Form Preview */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(
          "min-w-0 flex flex-col border-border/60",
          compact ? "border-t pt-2.5 space-y-2" : "border-t md:border-t-0 md:border-l pt-3 md:pt-0 md:pl-4 space-y-3"
        )}
      >
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-border/60">
          <span className={cn("font-mono uppercase tracking-wider text-muted-foreground", compact ? "text-[10px]" : "text-[11px]")}>
            Live Form Preview
          </span>
          <span className="font-mono text-[10px] text-muted-foreground uppercase">
            {compact ? "compact" : "default"}
          </span>
        </div>

        <div className={cn("flex flex-col", sp.gap)}>
          {fields.map((f) => {
            const err = errors[f.name];
            const val = values[f.name];
            return (
              <div key={f.id} className="min-w-0 flex flex-col">
                {f.type !== "checkbox" && (
                  <label className={cn("block font-medium text-foreground leading-snug", sp.label)}>
                    {f.label || f.name}
                    {f.required && <span className={cn("ml-1", colorStyle.text)}>*</span>}
                  </label>
                )}

                {f.type === "textarea" ? (
                  <textarea
                    rows={compact ? 2 : 3}
                    value={typeof val === "string" ? val : ""}
                    onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.value }))}
                    placeholder={f.placeholder || f.label}
                    className={cn(inputBase, "resize-y", err ? "border-destructive" : "border-border")}
                  />
                ) : f.type === "select" ? (
                  <div className="relative">
                    <select
                      value={typeof val === "string" ? val : ""}
                      onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.value }))}
                      style={{ appearance: "none", WebkitAppearance: "none", paddingRight: 28 }}
                      className={cn(inputBase, "cursor-pointer", err ? "border-destructive" : "border-border")}
                    >
                      <option value="">Select {f.label || "option"}</option>
                      {(f.options ?? ["Option A", "Option B"]).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                ) : f.type === "checkbox" ? (
                  <label className="inline-flex items-center gap-2 py-0.5 text-xs text-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.checked }))}
                      className="h-3.5 w-3.5 rounded border-border accent-foreground cursor-pointer"
                    />
                    <span className={compact ? "text-[11px]" : "text-xs"}>
                      {f.label || f.name}
                      {f.required && <span className={cn("ml-1", colorStyle.text)}>*</span>}
                    </span>
                  </label>
                ) : (
                  <input
                    type={f.type}
                    value={typeof val === "string" ? val : ""}
                    onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.value }))}
                    placeholder={f.placeholder || f.label}
                    className={cn(inputBase, err ? "border-destructive" : "border-border")}
                  />
                )}

                {err && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-destructive">
                    <AlertCircle className="h-3 w-3 shrink-0" /> {err}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="submit"
          className={cn(
            "w-full inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer transition-opacity hover:opacity-90 active:scale-[0.99]",
            inputShape,
            sp.btn,
            isLink
              ? cn("bg-transparent underline underline-offset-4", colorStyle.text)
              : isOutline
                ? cn("bg-transparent border-2", colorStyle.border, colorStyle.text)
                : isGhost
                  ? cn(colorStyle.bgSoft, colorStyle.text)
                  : colorStyle.bgSolid
          )}
        >
          <span>Submit Form</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>

        {submitted && (
          <div className={cn("border border-border bg-muted/30 p-2.5 space-y-1", inputShape)}>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Validated payload
            </p>
            <pre className="font-mono text-[10px] text-foreground/85 overflow-x-auto whitespace-pre-wrap break-all select-text">
              {JSON.stringify(submitted, null, 2)}
            </pre>
          </div>
        )}
      </form>
    </div>
  );
}

/* ─────────────────────────── 10. Filter Builder ─────────────────────────── */

const SAMPLE_ROWS = [
  { name: "Button", category: "UI", tier: "Free" },
  { name: "AI Chat", category: "UI", tier: "Pro" },
  { name: "Kanban Board", category: "Board", tier: "Pro" },
  { name: "Calendar", category: "UI", tier: "Free" },
  { name: "Workflow Builder", category: "Layout", tier: "Pro" },
];

export function FilterBuilderDemo() {
  return (
    <ProDemoShell title="Filter Builder" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <FilterBuilderInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function FilterBuilderInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  colorStyle: { bgSoft: string; text: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const [tier, setTier] = useState("All");
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () =>
      SAMPLE_ROWS.filter(
        (r) => (tier === "All" || r.tier === tier) && r.name.toLowerCase().includes(search.toLowerCase())
      ),
    [tier, search]
  );

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-2xl space-y-4", surfaceClass)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium", shapeClass, colorStyle.bgSoft)}>
          <Filter className="h-3.5 w-3.5" /> Rules
        </span>
        <select value={tier} onChange={(e) => setTier(e.target.value)} className={cn("h-8 border border-border bg-background px-2.5 text-xs", shapeClass)}>
          <option value="All">Tier: All</option>
          <option value="Free">Tier: Free</option>
          <option value="Pro">Tier: Pro</option>
        </select>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name contains…"
          className={cn("flex-1 min-w-[140px] h-8 border border-border bg-background px-3 text-xs", shapeClass)}
        />
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {filtered.length} / {SAMPLE_ROWS.length} matches
        </span>
      </div>
      <div className="divide-y divide-border/50 border border-border rounded-lg overflow-hidden bg-background">
        {filtered.map((row) => (
          <div key={row.name} className="flex items-center justify-between px-3 py-2 text-xs">
            <span className="font-medium text-foreground">{row.name}</span>
            <span className="flex items-center gap-2 text-muted-foreground">
              <span>{row.category}</span>
              <span className={cn("rounded px-1.5 py-0.5 font-mono text-[10px]", row.tier === "Pro" ? colorStyle.bgSoft : "bg-muted")}>
                {row.tier}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── 11. OTP Verification ─────────────────────────── */

export function OTPVerificationDemo() {
  return (
    <ProDemoShell title="OTP Verification" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass }) => (
        <OTPInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
        />
      )}
    </ProDemoShell>
  );
}

function OTPInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
}: {
  colorStyle: { bgSolid: string; text: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
}) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [verified, setVerified] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const updateDigit = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setVerified(false);
    if (clean && idx < 5) refs.current[idx + 1]?.focus();
  };

  return (
    <div style={halftoneStyle} className={cn("mx-auto w-full max-w-sm text-center space-y-4", surfaceClass)}>
      <div className="space-y-1">
        <p className="font-display text-base font-semibold text-foreground">Verify your code</p>
        <p className="text-xs text-muted-foreground">Enter any 6 digits to test auto-advance & verify.</p>
      </div>
      <div className="flex items-center justify-center gap-2">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            inputMode="numeric"
            maxLength={1}
            aria-label={`Digit ${i + 1}`}
            onChange={(e) => updateDigit(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
            }}
            className={cn(
              "h-11 w-10 text-center font-mono text-base font-semibold border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary",
              shapeClass
            )}
          />
        ))}
      </div>
      {verified ? (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" /> Code verified successfully!
        </p>
      ) : (
        <button
          type="button"
          disabled={digits.some((d) => !d)}
          onClick={() => setVerified(true)}
          className={cn("w-full h-9 text-xs font-medium disabled:opacity-40 cursor-pointer", shapeClass, colorStyle.bgSolid)}
        >
          Verify Code
        </button>
      )}
    </div>
  );
}
