"use client";

/**
 * @registry-slug puzzle-game
 * @registry-name Puzzle Game
 * @registry-description An interactive sliding-tile puzzle game with move counter, solvable shuffle, grid sizes, and full Future UI theming.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-dependency framer-motion lucide-react
 */

import React, { useCallback, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Shuffle, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export type PuzzleGameColor =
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
export type PuzzleGameTheme =
  | "default"
  | "modern"
  | "clean"
  | "futuristic"
  | "brutal"
  | "halftone";
export type PuzzleGameShape = "default" | "square" | "rounded" | "sharp";
export type PuzzleGameSpacing = "default" | "2x" | "4x" | "6x" | "8x";
export type PuzzleGameVariant = "solid" | "outline" | "ghost" | "link";

export interface PuzzleGameProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  gridSize?: 3 | 4;
  compact?: boolean;
  variant?: PuzzleGameVariant;
  theme?: PuzzleGameTheme;
  color?: PuzzleGameColor;
  shape?: PuzzleGameShape;
  spacing?: PuzzleGameSpacing;
  onSolve?: (moves: number) => void;
}

interface ColorTokens {
  solidBg: string;
  softBg: string;
  text: string;
  border: string;
  accentDot: string;
}

const COLOR_MAP: Record<PuzzleGameColor, ColorTokens> = {
  default: {
    solidBg: "bg-foreground text-background",
    softBg: "bg-muted/75 text-foreground",
    text: "text-foreground",
    border: "border-border",
    accentDot: "bg-foreground",
  },
  blue: {
    solidBg: "bg-blue-600 text-white",
    softBg: "bg-blue-600/12 text-blue-700 dark:text-blue-300",
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-600/40 dark:border-blue-400/40",
    accentDot: "bg-blue-600 dark:bg-blue-400",
  },
  emerald: {
    solidBg: "bg-emerald-600 text-white",
    softBg: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-600/40 dark:border-emerald-400/40",
    accentDot: "bg-emerald-500 dark:bg-emerald-400",
  },
  rose: {
    solidBg: "bg-rose-600 text-white",
    softBg: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
    text: "text-rose-600 dark:text-rose-400",
    border: "border-rose-500/40 dark:border-rose-400/40",
    accentDot: "bg-rose-500 dark:bg-rose-400",
  },
  amber: {
    solidBg: "bg-amber-600 text-white",
    softBg: "bg-amber-500/14 text-amber-800 dark:text-amber-300",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-500/45 dark:border-amber-400/40",
    accentDot: "bg-amber-500 dark:bg-amber-400",
  },
  violet: {
    solidBg: "bg-violet-600 text-white",
    softBg: "bg-violet-600/12 text-violet-700 dark:text-violet-300",
    text: "text-violet-600 dark:text-violet-400",
    border: "border-violet-600/40 dark:border-violet-400/40",
    accentDot: "bg-violet-600 dark:bg-violet-400",
  },
  indigo: {
    solidBg: "bg-indigo-600 text-white",
    softBg: "bg-indigo-600/12 text-indigo-700 dark:text-indigo-300",
    text: "text-indigo-600 dark:text-indigo-400",
    border: "border-indigo-600/40 dark:border-indigo-400/40",
    accentDot: "bg-indigo-600 dark:bg-indigo-400",
  },
  sky: {
    solidBg: "bg-sky-600 text-white",
    softBg: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
    text: "text-sky-600 dark:text-sky-400",
    border: "border-sky-500/40 dark:border-sky-400/40",
    accentDot: "bg-sky-500 dark:bg-sky-400",
  },
  slate: {
    solidBg: "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-950",
    softBg: "bg-slate-500/12 text-slate-700 dark:text-slate-300",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-500/40 dark:border-slate-400/40",
    accentDot: "bg-slate-600 dark:bg-slate-300",
  },
  orange: {
    solidBg: "bg-orange-600 text-white",
    softBg: "bg-orange-500/12 text-orange-700 dark:text-orange-300",
    text: "text-orange-600 dark:text-orange-400",
    border: "border-orange-500/45 dark:border-orange-400/40",
    accentDot: "bg-orange-500 dark:bg-orange-400",
  },
};

const SHAPE_MAP: Record<PuzzleGameShape, { shell: string; tile: string; btn: string }> = {
  default: { shell: "rounded-2xl", tile: "rounded-xl", btn: "rounded-lg" },
  square: { shell: "rounded-none", tile: "rounded-none", btn: "rounded-none" },
  rounded: { shell: "rounded-3xl", tile: "rounded-2xl", btn: "rounded-full" },
  sharp: { shell: "rounded-md", tile: "rounded", btn: "rounded" },
};

const SPACING_MAP: Record<PuzzleGameSpacing, { shell: string; grid: string }> = {
  default: { shell: "p-4 sm:p-5 gap-3.5", grid: "gap-2" },
  "2x": { shell: "p-3 gap-2.5", grid: "gap-1.5" },
  "4x": { shell: "p-4 sm:p-5 gap-3.5", grid: "gap-2" },
  "6x": { shell: "p-5 sm:p-6 gap-4.5", grid: "gap-2.5" },
  "8x": { shell: "p-6 sm:p-7 gap-5.5", grid: "gap-3" },
};

const COMPACT_SPACING_MAP: Record<PuzzleGameSpacing, { shell: string; grid: string }> = {
  default: { shell: "p-2.5 gap-2", grid: "gap-1.5" },
  "2x": { shell: "p-2 gap-1.5", grid: "gap-1" },
  "4x": { shell: "p-2.5 gap-2", grid: "gap-1.5" },
  "6x": { shell: "p-3 gap-2.5", grid: "gap-1.5" },
  "8x": { shell: "p-3.5 gap-3", grid: "gap-2" },
};

function createSolved(size: number): number[] {
  const total = size * size;
  return Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1));
}

function createInitialBoard(size: 3 | 4): number[] {
  // Deterministic 2-move near-solved starting state for clean SSR hydration
  const solved = createSolved(size);
  const last = size * size - 1;
  [solved[last], solved[last - 1]] = [solved[last - 1], solved[last]];
  [solved[last - 1], solved[last - 1 - size]] = [solved[last - 1 - size], solved[last - 1]];
  return solved;
}

function generateShuffledBoard(size: 3 | 4): number[] {
  const next = createSolved(size);
  let empty = size * size - 1;
  let lastEmpty = -1;
  const steps = size === 3 ? 28 : 48;

  for (let i = 0; i < steps; i++) {
    const emptyRow = Math.floor(empty / size);
    const candidates = [empty - 1, empty + 1, empty - size, empty + size].filter((c) => {
      if (c < 0 || c >= size * size || c === lastEmpty) return false;
      return Math.abs(c - empty) === size || Math.floor(c / size) === emptyRow;
    });
    const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? candidates[0];
    if (pick === undefined) continue;
    [next[empty], next[pick]] = [next[pick], next[empty]];
    lastEmpty = empty;
    empty = pick;
  }

  return next;
}

export const PuzzleGame: React.FC<PuzzleGameProps> = ({
  gridSize = 3,
  compact = false,
  variant = "solid",
  theme = "default",
  color = "default",
  shape = "default",
  spacing = "default",
  onSolve,
  className,
  ...props
}) => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const solved = useMemo(() => createSolved(gridSize), [gridSize]);
  const [prevGridSize, setPrevGridSize] = useState(gridSize);
  const [tiles, setTiles] = useState<number[]>(() => createInitialBoard(gridSize));
  const [moves, setMoves] = useState(0);

  if (prevGridSize !== gridSize) {
    setPrevGridSize(gridSize);
    setTiles(createInitialBoard(gridSize));
    setMoves(0);
  }

  const tokens = COLOR_MAP[color] ?? COLOR_MAP.default;
  const shapes = SHAPE_MAP[shape] ?? SHAPE_MAP.default;
  const space = (compact ? COMPACT_SPACING_MAP[spacing] : SPACING_MAP[spacing]) ?? SPACING_MAP.default;

  const isSolved = tiles.every((t, i) => t === solved[i]);
  const isGhost = variant === "ghost";
  const isOutline = variant === "outline";
  const isLink = variant === "link";

  const moveTile = useCallback(
    (idx: number) => {
      const empty = tiles.indexOf(0);
      const sameRow =
        Math.floor(idx / gridSize) === Math.floor(empty / gridSize) &&
        Math.abs(idx - empty) === 1;
      const sameCol = Math.abs(idx - empty) === gridSize;
      if (!sameRow && !sameCol) return;

      const next = [...tiles];
      [next[idx], next[empty]] = [next[empty], next[idx]];
      const nextMoves = moves + 1;
      setTiles(next);
      setMoves(nextMoves);

      if (next.every((t, i) => t === solved[i])) {
        onSolve?.(nextMoves);
      }
    },
    [gridSize, moves, onSolve, solved, tiles]
  );

  const shuffle = useCallback(() => {
    setTiles(generateShuffledBoard(gridSize));
    setMoves(0);
  }, [gridSize]);

  const reset = useCallback(() => {
    setTiles(createInitialBoard(gridSize));
    setMoves(0);
  }, [gridSize]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const empty = tiles.indexOf(0);
      const row = Math.floor(empty / gridSize);
      const col = empty % gridSize;
      let target = -1;

      if (e.key === "ArrowUp" && row < gridSize - 1) target = empty + gridSize;
      else if (e.key === "ArrowDown" && row > 0) target = empty - gridSize;
      else if (e.key === "ArrowLeft" && col < gridSize - 1) target = empty + 1;
      else if (e.key === "ArrowRight" && col > 0) target = empty - 1;

      if (target >= 0) {
        e.preventDefault();
        moveTile(target);
      }
    },
    [gridSize, moveTile, tiles]
  );

  const shellClass = cn(
    "relative w-full mx-auto flex flex-col outline-none",
    compact
      ? gridSize === 4
        ? "max-w-[236px]"
        : "max-w-[216px]"
      : gridSize === 4
        ? "max-w-[360px]"
        : "max-w-[316px]",
    "transition-[max-width,border-color,background-color,border-radius,padding] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    shapes.shell,
    space.shell,
    isGhost || isLink
      ? "border border-transparent bg-transparent"
      : isOutline
        ? cn("border-2 bg-transparent", theme === "brutal" ? "border-4 border-foreground" : tokens.border)
        : theme === "modern"
          ? cn("border bg-card/70 backdrop-blur-xl", color === "default" ? "border-border/80" : tokens.border)
          : theme === "brutal"
            ? cn("border-4 bg-card", color === "default" ? "border-foreground" : tokens.border)
            : theme === "halftone"
              ? cn(
                  "border-2 border-dashed bg-card bg-[radial-gradient(hsl(var(--foreground)/0.08)_1px,transparent_1px)] [background-size:12px_12px]",
                  color === "default" ? "border-border" : tokens.border
                )
              : theme === "futuristic"
                ? cn("border bg-card", color === "default" ? "border-foreground/25" : tokens.border)
                : theme === "clean"
                  ? "border border-border/50 bg-card"
                  : cn("border bg-card", color === "default" ? "border-border" : tokens.border)
  );

  const controlBtnClass = cn(
    "inline-flex items-center gap-1 font-mono cursor-pointer transition-colors",
    compact ? "h-6 px-2 text-[10px]" : "h-7 px-2.5 text-[11px]",
    shapes.btn,
    isLink
      ? cn("bg-transparent underline underline-offset-4", tokens.text)
      : isGhost
        ? "bg-transparent hover:bg-muted text-muted-foreground hover:text-foreground"
        : "border border-border bg-background text-foreground hover:bg-muted"
  );

  return (
    <div
      role="application"
      aria-label="Sliding Tile Puzzle Game"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn(shellClass, className)}
      {...props}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono">
          <span className={cn("rounded-full shrink-0", compact ? "h-1.5 w-1.5" : "h-2 w-2", tokens.accentDot)} />
          <span className={cn("text-muted-foreground tabular-nums", compact ? "text-[11px]" : "text-xs")}>
            Moves: <strong className="text-foreground">{moves}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={reset}
            aria-label="Reset puzzle"
            className={controlBtnClass}
          >
            <RotateCcw className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
          </button>
          <button
            type="button"
            onClick={shuffle}
            className={controlBtnClass}
          >
            <Shuffle className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
            {!compact && <span>Shuffle</span>}
          </button>
        </div>
      </div>

      {/* Tile Grid */}
      <div
        className={cn("grid", space.grid)}
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {tiles.map((t, i) => {
          const isCorrectSlot = t === i + 1;
          if (t === 0) {
            return (
              <div
                key={`empty-${i}`}
                aria-hidden="true"
                className={cn(
                  "aspect-square border border-dashed border-border/60 bg-muted/20",
                  shapes.tile
                )}
              />
            );
          }

          return (
            <motion.button
              key={t}
              type="button"
              layout={!prefersReducedMotion}
              transition={{ duration: prefersReducedMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              onClick={() => moveTile(i)}
              className={cn(
                "aspect-square flex items-center justify-center tabular-nums cursor-pointer transition-colors",
                shapes.tile,
                compact
                  ? gridSize === 4
                    ? "text-xs"
                    : "text-sm"
                  : gridSize === 4
                    ? "text-base"
                    : "text-xl",
                theme === "brutal" && "font-mono font-black border-2 border-foreground",
                theme === "futuristic" && "font-mono font-semibold",
                theme === "halftone" && "font-serif font-bold italic",
                theme === "clean" && "font-light",
                (theme === "default" || theme === "modern") && "font-semibold",
                isLink
                  ? cn("bg-transparent border border-transparent hover:underline underline-offset-4", isCorrectSlot ? tokens.text : "text-foreground")
                  : isGhost
                    ? cn("border border-transparent", isCorrectSlot ? tokens.softBg : "hover:bg-muted/70 text-foreground")
                    : isOutline
                      ? cn("bg-transparent border-2", isCorrectSlot ? cn(tokens.border, tokens.text) : "border-border text-foreground hover:bg-muted/40")
                      : isCorrectSlot && isSolved
                        ? cn(tokens.solidBg, "border border-transparent")
                        : isCorrectSlot
                          ? cn(tokens.softBg, "border", color === "default" ? "border-border" : tokens.border)
                          : cn("bg-background border border-border text-foreground hover:bg-muted/50", theme === "brutal" && "border-2 border-foreground")
              )}
            >
              {t}
            </motion.button>
          );
        })}
      </div>

      {/* Solved Banner */}
      {isSolved && (
        <div
          className={cn(
            "flex items-center justify-center gap-1.5 font-mono font-medium",
            compact ? "text-[10px]" : "text-xs",
            "text-emerald-600 dark:text-emerald-400"
          )}
        >
          <Trophy className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
          <span>Solved in {moves} {moves === 1 ? "move" : "moves"}!</span>
        </div>
      )}
    </div>
  );
};

PuzzleGame.displayName = "PuzzleGame";

export default PuzzleGame;
