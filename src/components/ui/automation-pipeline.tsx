"use client";

/**
 * @registry-slug automation-pipeline
 * @registry-name Automation Pipeline
 * @registry-description A lightweight interactive linear workflow pipeline with step selection, dynamic node addition, and animated run playback.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-dependency lucide-react
 */

import React, { useEffect, useRef, useState } from "react";
import { Play, Plus, Trash2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export type AutomationPipelineColor =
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
export type AutomationPipelineTheme =
  | "default"
  | "modern"
  | "clean"
  | "futuristic"
  | "brutal"
  | "halftone";
export type AutomationPipelineShape = "default" | "square" | "rounded" | "sharp";
export type AutomationPipelineSpacing = "default" | "2x" | "4x" | "6x" | "8x";
export type AutomationPipelineVariant = "solid" | "outline" | "ghost" | "link";

export interface PipelineStep {
  id: string;
  title: string;
  kind: string;
}

export interface AutomationPipelineProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  initialSteps?: PipelineStep[];
  title?: string;
  maxSteps?: number;
  compact?: boolean;
  variant?: AutomationPipelineVariant;
  theme?: AutomationPipelineTheme;
  color?: AutomationPipelineColor;
  shape?: AutomationPipelineShape;
  spacing?: AutomationPipelineSpacing;
  onRunComplete?: (steps: PipelineStep[]) => void;
}

const COLOR_MAP: Record<AutomationPipelineColor, { solidBg: string; softBg: string; border: string; text: string }> = {
  default: { solidBg: "bg-foreground text-background", softBg: "bg-muted text-foreground", border: "border-foreground/40", text: "text-foreground" },
  blue: { solidBg: "bg-blue-600 text-white", softBg: "bg-blue-500/12 text-blue-700 dark:text-blue-300", border: "border-blue-500/45", text: "text-blue-600 dark:text-blue-400" },
  emerald: { solidBg: "bg-emerald-600 text-white", softBg: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300", border: "border-emerald-500/45", text: "text-emerald-600 dark:text-emerald-400" },
  rose: { solidBg: "bg-rose-600 text-white", softBg: "bg-rose-500/12 text-rose-700 dark:text-rose-300", border: "border-rose-500/45", text: "text-rose-600 dark:text-rose-400" },
  amber: { solidBg: "bg-amber-600 text-white", softBg: "bg-amber-500/14 text-amber-800 dark:text-amber-300", border: "border-amber-500/45", text: "text-amber-700 dark:text-amber-400" },
  violet: { solidBg: "bg-violet-600 text-white", softBg: "bg-violet-500/12 text-violet-700 dark:text-violet-300", border: "border-violet-500/45", text: "text-violet-600 dark:text-violet-400" },
  indigo: { solidBg: "bg-indigo-600 text-white", softBg: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300", border: "border-indigo-500/45", text: "text-indigo-600 dark:text-indigo-400" },
  sky: { solidBg: "bg-sky-600 text-white", softBg: "bg-sky-500/12 text-sky-700 dark:text-sky-300", border: "border-sky-500/45", text: "text-sky-600 dark:text-sky-400" },
  slate: { solidBg: "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-950", softBg: "bg-slate-500/12 text-slate-700 dark:text-slate-300", border: "border-slate-500/45", text: "text-slate-700 dark:text-slate-300" },
  orange: { solidBg: "bg-orange-600 text-white", softBg: "bg-orange-500/12 text-orange-700 dark:text-orange-300", border: "border-orange-500/45", text: "text-orange-600 dark:text-orange-400" },
};

const SHAPE_MAP: Record<AutomationPipelineShape, { shell: string; card: string; btn: string }> = {
  default: { shell: "rounded-2xl", card: "rounded-xl", btn: "rounded-lg" },
  square: { shell: "rounded-none", card: "rounded-none", btn: "rounded-none" },
  rounded: { shell: "rounded-3xl", card: "rounded-2xl", btn: "rounded-full" },
  sharp: { shell: "rounded-md", card: "rounded", btn: "rounded" },
};

const SPACING_MAP: Record<AutomationPipelineSpacing, { shell: string; card: string; gap: string }> = {
  default: { shell: "p-4 sm:p-5 space-y-4", card: "p-3.5", gap: "gap-3" },
  "2x": { shell: "p-3 space-y-2.5", card: "p-2.5", gap: "gap-2" },
  "4x": { shell: "p-4 sm:p-5 space-y-4", card: "p-3.5", gap: "gap-3" },
  "6x": { shell: "p-5 sm:p-6 space-y-5", card: "p-4", gap: "gap-4" },
  "8x": { shell: "p-6 sm:p-7 space-y-6", card: "p-5", gap: "gap-5" },
};

const DEFAULT_STEPS: PipelineStep[] = [
  { id: "n1", title: "Webhook Trigger", kind: "Trigger" },
  { id: "n2", title: "Validate Payload", kind: "Logic" },
  { id: "n3", title: "Send Email", kind: "Action" },
];

export const AutomationPipeline: React.FC<AutomationPipelineProps> = ({
  initialSteps = DEFAULT_STEPS,
  title = "Automation Pipeline",
  maxSteps = 5,
  compact = false,
  variant = "solid",
  theme = "default",
  color = "default",
  shape = "default",
  spacing = "default",
  onRunComplete,
  className,
  ...props
}) => {
  const [nodes, setNodes] = useState<PipelineStep[]>(initialSteps);
  const [selected, setSelected] = useState<string>(initialSteps[0]?.id ?? "");
  const [runningIdx, setRunningIdx] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextIdRef = useRef(initialSteps.length + 1);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const tokens = COLOR_MAP[color] ?? COLOR_MAP.default;
  const shapes = SHAPE_MAP[shape] ?? SHAPE_MAP.default;
  const space = SPACING_MAP[spacing] ?? SPACING_MAP.default;

  const isGhost = variant === "ghost";
  const isOutline = variant === "outline";
  const isLink = variant === "link";

  const runFlow = () => {
    if (runningIdx !== null || nodes.length === 0) return;
    let step = 0;
    setRunningIdx(0);
    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= nodes.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setRunningIdx(null);
        onRunComplete?.(nodes);
      } else {
        setRunningIdx(step);
      }
    }, 450);
  };

  const addNode = () => {
    if (nodes.length >= maxSteps) return;
    const id = `n${nextIdRef.current++}`;
    setNodes((prev) => [...prev, { id, title: `Step ${prev.length + 1}`, kind: "Action" }]);
  };

  const removeNode = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (nodes.length <= 1) return;
    setNodes((prev) => prev.filter((n) => n.id !== id));
    if (selected === id) {
      const next = nodes.find((n) => n.id !== id);
      if (next) setSelected(next.id);
    }
  };

  const shellClass = cn(
    "mx-auto w-full transition-[max-width,border-color,background-color,border-radius,padding] duration-200",
    compact ? "max-w-md p-3 space-y-3" : cn("max-w-3xl", space.shell),
    shapes.shell,
    isLink
      ? "border-0 border-b border-border rounded-none bg-transparent"
      : isGhost
        ? "border border-transparent bg-muted/15"
        : isOutline
          ? cn("border-2 bg-transparent", tokens.border)
          : theme === "modern"
            ? cn("border bg-card/70 backdrop-blur-md", color === "default" ? "border-border/80" : tokens.border)
            : theme === "brutal"
              ? cn("border-4 bg-card", color === "default" ? "border-foreground" : tokens.border)
              : theme === "halftone"
                ? cn(
                    "border-2 border-dashed bg-card bg-[radial-gradient(hsl(var(--foreground)/0.08)_1px,transparent_1px)] [background-size:12px_12px]",
                    color === "default" ? "border-border" : tokens.border
                  )
                : theme === "futuristic"
                  ? cn("border bg-card font-mono", color === "default" ? "border-foreground/25" : tokens.border)
                  : theme === "clean"
                    ? "border border-border/60 bg-card"
                    : cn("border bg-card", color === "default" ? "border-border" : tokens.border)
  );

  return (
    <div className={cn(shellClass, className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/60">
        <span className={cn("font-mono font-medium text-foreground", compact ? "text-[11px]" : "text-xs")}>
          {title}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={nodes.length >= maxSteps}
            onClick={addNode}
            className={cn(
              "inline-flex items-center gap-1 border border-border bg-background text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer transition-colors",
              compact ? "h-7 px-2 text-[11px]" : "h-8 px-2.5 text-xs",
              shapes.btn
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Node</span>
          </button>
          <button
            type="button"
            onClick={runFlow}
            disabled={runningIdx !== null}
            className={cn(
              "inline-flex items-center gap-1.5 font-medium cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60",
              compact ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-xs",
              shapes.btn,
              isLink
                ? cn("bg-transparent underline underline-offset-4 px-1", tokens.text)
                : isOutline
                  ? cn("bg-transparent border-2", tokens.border, tokens.text)
                  : isGhost
                    ? cn(tokens.softBg, tokens.text)
                    : tokens.solidBg
            )}
          >
            <Play className="h-3 w-3" />
            {runningIdx !== null ? "Running…" : "Run"}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "flex items-stretch overflow-x-auto py-2",
          compact ? "flex-col gap-2" : cn("flex-col sm:flex-row sm:items-center", space.gap)
        )}
      >
        {nodes.map((node, i) => {
          const isRunning = runningIdx === i;
          const isSelected = selected === node.id;
          return (
            <React.Fragment key={node.id}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelected(node.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(node.id);
                  }
                }}
                className={cn(
                  "group relative flex-1 text-left border transition-colors cursor-pointer",
                  compact ? "p-2.5" : cn("min-w-[140px]", space.card),
                  shapes.card,
                  theme === "brutal" && "border-2 border-foreground",
                  isRunning
                    ? cn("ring-2 ring-ring", tokens.softBg, tokens.border)
                    : isSelected
                      ? cn("bg-background", tokens.border)
                      : "bg-muted/30 border-border hover:border-foreground/30"
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={cn("font-mono text-[10px] uppercase tracking-wider", tokens.text)}>
                    {node.kind}
                  </span>
                  <div className="flex items-center gap-1">
                    {nodes.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove ${node.title}`}
                        onClick={(e) => removeNode(e, node.id)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-opacity cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                    <Zap className={cn("h-3 w-3", isRunning ? tokens.text : "text-muted-foreground")} />
                  </div>
                </div>
                <p className={cn("font-semibold text-foreground truncate", compact ? "text-[11px]" : "text-xs")}>
                  {node.title}
                </p>
              </div>
              {i < nodes.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "bg-border shrink-0",
                    compact ? "h-3 w-px mx-auto" : "hidden sm:block h-px w-6"
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

AutomationPipeline.displayName = "AutomationPipeline";

export default AutomationPipeline;
