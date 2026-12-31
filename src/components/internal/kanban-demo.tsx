"use client";

import { useDemoPreset } from "./pro-demos/demo-shell";
import { useState } from "react";
import { GripVertical, Plus, RotateCcw } from "lucide-react";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import { cn } from "@/lib/utils";

// Sample project for the public preview. No imports from the paid package.
type DemoColor =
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
type DemoLayout = "default" | "compact" | "enterprise" | "minimal";
type DemoVariant = "solid" | "outline" | "ghost" | "link";
type DemoTheme = "default" | "modern" | "clean" | "futuristic" | "brutal" | "halftone";
type DemoShape = "default" | "square" | "rounded" | "sharp";
type DemoSpacing = "default" | "2x" | "4x" | "6x" | "8x";

const LAYOUTS: readonly DemoLayout[] = ["default", "compact", "enterprise", "minimal"];
const VARIANTS: readonly DemoVariant[] = ["solid", "outline", "ghost", "link"];
const THEMES: readonly DemoTheme[] = ["default", "modern", "clean", "futuristic", "brutal", "halftone"];
const SHAPES: readonly DemoShape[] = ["default", "square", "rounded", "sharp"];
const SPACINGS: readonly DemoSpacing[] = ["default", "2x", "4x", "6x", "8x"];

const COLOR_STYLES: Record<
  DemoColor,
  {
    accentText: string;
    accentBg: string;
    accentSoft: string;
    accentBorder: string;
    dot: string;
    badgeSolid: string;
    badgeOutline: string;
    laneSolid: string;
    headerBar: string;
  }
> = {
  default: {
    accentText: "text-foreground",
    accentBg: "bg-foreground text-background",
    accentSoft: "bg-foreground/10 text-foreground",
    accentBorder: "border-foreground/30",
    dot: "bg-foreground",
    badgeSolid: "bg-foreground text-background",
    badgeOutline: "border border-foreground/40 text-foreground",
    laneSolid: "bg-muted/50",
    headerBar: "border-t-2 border-t-foreground",
  },
  blue: {
    accentText: "text-blue-600 dark:text-blue-400",
    accentBg: "bg-blue-600 text-white",
    accentSoft: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
    accentBorder: "border-blue-500/40",
    dot: "bg-blue-600 dark:bg-blue-400",
    badgeSolid: "bg-blue-600 text-white",
    badgeOutline: "border border-blue-500/50 text-blue-700 dark:text-blue-300",
    laneSolid: "bg-blue-500/[0.06] dark:bg-blue-500/[0.08]",
    headerBar: "border-t-2 border-t-blue-600 dark:border-t-blue-400",
  },
  emerald: {
    accentText: "text-emerald-600 dark:text-emerald-400",
    accentBg: "bg-emerald-500 text-white",
    accentSoft: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    accentBorder: "border-emerald-500/40",
    dot: "bg-emerald-500 dark:bg-emerald-400",
    badgeSolid: "bg-emerald-500 text-white",
    badgeOutline: "border border-emerald-500/50 text-emerald-700 dark:text-emerald-300",
    laneSolid: "bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08]",
    headerBar: "border-t-2 border-t-emerald-500 dark:border-t-emerald-400",
  },
  rose: {
    accentText: "text-rose-600 dark:text-rose-400",
    accentBg: "bg-rose-500 text-white",
    accentSoft: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    accentBorder: "border-rose-500/40",
    dot: "bg-rose-500 dark:bg-rose-400",
    badgeSolid: "bg-rose-500 text-white",
    badgeOutline: "border border-rose-500/50 text-rose-700 dark:text-rose-300",
    laneSolid: "bg-rose-500/[0.06] dark:bg-rose-500/[0.08]",
    headerBar: "border-t-2 border-t-rose-500 dark:border-t-rose-400",
  },
  amber: {
    accentText: "text-amber-600 dark:text-amber-400",
    accentBg: "bg-amber-500 text-zinc-950",
    accentSoft: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
    accentBorder: "border-amber-500/40",
    dot: "bg-amber-500 dark:bg-amber-400",
    badgeSolid: "bg-amber-500 text-zinc-950",
    badgeOutline: "border border-amber-500/50 text-amber-700 dark:text-amber-300",
    laneSolid: "bg-amber-500/[0.07] dark:bg-amber-500/[0.08]",
    headerBar: "border-t-2 border-t-amber-500 dark:border-t-amber-400",
  },
  violet: {
    accentText: "text-violet-600 dark:text-violet-400",
    accentBg: "bg-violet-600 text-white",
    accentSoft: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    accentBorder: "border-violet-500/40",
    dot: "bg-violet-600 dark:bg-violet-400",
    badgeSolid: "bg-violet-600 text-white",
    badgeOutline: "border border-violet-500/50 text-violet-700 dark:text-violet-300",
    laneSolid: "bg-violet-500/[0.06] dark:bg-violet-500/[0.08]",
    headerBar: "border-t-2 border-t-violet-600 dark:border-t-violet-400",
  },
  indigo: {
    accentText: "text-indigo-600 dark:text-indigo-400",
    accentBg: "bg-indigo-600 text-white",
    accentSoft: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    accentBorder: "border-indigo-500/40",
    dot: "bg-indigo-600 dark:bg-indigo-400",
    badgeSolid: "bg-indigo-600 text-white",
    badgeOutline: "border border-indigo-500/50 text-indigo-700 dark:text-indigo-300",
    laneSolid: "bg-indigo-500/[0.06] dark:bg-indigo-500/[0.08]",
    headerBar: "border-t-2 border-t-indigo-600 dark:border-t-indigo-400",
  },
  sky: {
    accentText: "text-sky-600 dark:text-sky-400",
    accentBg: "bg-sky-500 text-white",
    accentSoft: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    accentBorder: "border-sky-500/40",
    dot: "bg-sky-500 dark:bg-sky-400",
    badgeSolid: "bg-sky-500 text-white",
    badgeOutline: "border border-sky-500/50 text-sky-700 dark:text-sky-300",
    laneSolid: "bg-sky-500/[0.06] dark:bg-sky-500/[0.08]",
    headerBar: "border-t-2 border-t-sky-500 dark:border-t-sky-400",
  },
  slate: {
    accentText: "text-slate-600 dark:text-slate-300",
    accentBg: "bg-slate-600 text-white",
    accentSoft: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
    accentBorder: "border-slate-500/40",
    dot: "bg-slate-600 dark:bg-slate-400",
    badgeSolid: "bg-slate-600 text-white",
    badgeOutline: "border border-slate-500/50 text-slate-700 dark:text-slate-300",
    laneSolid: "bg-slate-500/[0.07] dark:bg-slate-500/[0.09]",
    headerBar: "border-t-2 border-t-slate-600 dark:border-t-slate-400",
  },
  orange: {
    accentText: "text-orange-600 dark:text-orange-400",
    accentBg: "bg-orange-500 text-white",
    accentSoft: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
    accentBorder: "border-orange-500/40",
    dot: "bg-orange-500 dark:bg-orange-400",
    badgeSolid: "bg-orange-500 text-white",
    badgeOutline: "border border-orange-500/50 text-orange-700 dark:text-orange-300",
    laneSolid: "bg-orange-500/[0.06] dark:bg-orange-500/[0.08]",
    headerBar: "border-t-2 border-t-orange-500 dark:border-t-orange-400",
  },
};

const SHAPE_CLASSES: Record<DemoShape, { lane: string; card: string; control: string }> = {
  default: { lane: "rounded-xl", card: "rounded-lg", control: "rounded-md" },
  square: { lane: "rounded-none", card: "rounded-none", control: "rounded-none" },
  rounded: { lane: "rounded-2xl", card: "rounded-xl", control: "rounded-full" },
  sharp: { lane: "rounded-[2px]", card: "rounded-[2px]", control: "rounded-[2px]" },
};

const SPACING_CLASSES: Record<DemoSpacing, { grid: string; lane: string; stack: string; card: string }> = {
  default: { grid: "gap-3", lane: "p-3", stack: "space-y-2.5", card: "p-3" },
  "2x": { grid: "gap-2", lane: "p-2", stack: "space-y-2", card: "p-2" },
  "4x": { grid: "gap-4", lane: "p-4", stack: "space-y-3", card: "p-4" },
  "6x": { grid: "gap-5", lane: "p-5", stack: "space-y-4", card: "p-4" },
  "8x": { grid: "gap-6", lane: "p-6", stack: "space-y-4", card: "p-5" },
};

const LANES = ["Backlog", "In progress", "Done"] as const;
const LANE_DOTS = ["bg-slate-400", "bg-amber-500", "bg-emerald-500"] as const;

interface DemoTask {
  id: number;
  label: string;
  title: string;
  owner: string;
  priority: "Low" | "Med" | "High";
  lane: number;
}

const INITIAL_TASKS: DemoTask[] = [
  { id: 1, label: "Design", title: "Review mobile layouts", owner: "AH", priority: "Med", lane: 0 },
  { id: 2, label: "Content", title: "Write release notes", owner: "SK", priority: "Low", lane: 0 },
  { id: 3, label: "Engineering", title: "Connect search filters", owner: "AK", priority: "High", lane: 1 },
  { id: 4, label: "Design", title: "Polish onboarding", owner: "SK", priority: "Med", lane: 1 },
  { id: 5, label: "QA", title: "Check keyboard navigation", owner: "AH", priority: "High", lane: 2 },
  { id: 6, label: "Engineering", title: "Publish style tokens", owner: "AK", priority: "Low", lane: 2 },
];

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

export function KanbanDemo() {
  const preset = useDemoPreset();
  const [tasks, setTasks] = useState<DemoTask[]>(INITIAL_TASKS);
  const [dragged, setDragged] = useState<number | null>(null);
  const [layout, setLayout] = useState<DemoLayout>("default");
  const [variant, setVariant] = useState<DemoVariant>("solid");
  const [theme, setTheme] = useState<DemoTheme>(preset?.theme ?? "default");
  const [color, setColor] = useState<DemoColor>(preset?.color ?? "default");
  const [shape, setShape] = useState<DemoShape>("default");
  const [spacing, setSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");

  const c = COLOR_STYLES[color];
  const s = SHAPE_CLASSES[shape];
  const sp = SPACING_CLASSES[spacing];

  function move(taskId: number, lane: number) {
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, lane } : task))
    );
    setDragged(null);
  }

  function addSampleTask(lane: number) {
    const nextId = Math.max(0, ...tasks.map((t) => t.id)) + 1;
    setTasks((current) => [
      ...current,
      {
        id: nextId,
        label: "Task",
        title: `New item #${nextId}`,
        owner: "YU",
        priority: "Med",
        lane,
      },
    ]);
  }

  function getLaneClass(isMinimal: boolean) {
    const baseVariant =
      variant === "solid"
        ? cn(c.laneSolid, "border border-border/50")
        : variant === "outline"
          ? cn("bg-transparent border-2", c.accentBorder)
          : variant === "ghost"
            ? "bg-muted/20 border border-transparent"
            : "bg-transparent border-0 border-b border-border";

    const themeMod =
      theme === "modern"
        ? "backdrop-blur-md bg-background/55 border border-border/70"
        : theme === "clean"
          ? "bg-background border border-border/70"
          : theme === "futuristic"
            ? cn("bg-background/90 border font-mono", c.accentBorder, c.headerBar)
            : theme === "brutal"
              ? "bg-background border-4 border-foreground"
              : theme === "halftone"
                ? "bg-background border border-border/80"
                : "";

    return cn(
      s.lane,
      sp.lane,
      sp.stack,
      "min-h-64 transition-colors",
      isMinimal ? "bg-transparent border-0 px-1" : baseVariant,
      themeMod,
      layout === "enterprise" && theme !== "brutal" && c.headerBar
    );
  }

  function getCardClass() {
    const baseVariant =
      variant === "solid"
        ? "bg-card border border-border"
        : variant === "outline"
          ? cn("bg-transparent border", c.accentBorder)
          : variant === "ghost"
            ? "bg-muted/35 border border-transparent hover:bg-muted/60"
            : "bg-transparent border-0 border-b border-border/80";

    const themeMod =
      theme === "modern"
        ? "backdrop-blur-sm bg-card/75 border-border/60"
        : theme === "clean"
          ? "bg-card border-border/70"
          : theme === "futuristic"
            ? cn("bg-card border", c.accentBorder)
            : theme === "brutal"
              ? "bg-card border-2 border-foreground"
              : theme === "halftone"
                ? "bg-card border border-foreground/25"
                : "";

    return cn(
      "cursor-grab active:cursor-grabbing transition-colors",
      variant !== "link" && s.card,
      layout === "compact" ? "p-2.5" : sp.card,
      layout === "minimal" ? "bg-transparent border-0 border-b border-border/70 rounded-none px-1" : baseVariant,
      themeMod
    );
  }

  const extraControls = (
    <>
      <ControlRow label="Style Variant" options={VARIANTS} value={variant} onChange={setVariant} />
      <ControlRow label="UI Theme" options={THEMES} value={theme} onChange={setTheme} />
      <ControlRow label="Shape" options={SHAPES} value={shape} onChange={setShape} />
      <ControlRow label="Spacing" options={SPACINGS} value={spacing} onChange={setSpacing} uppercase />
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

  return (
    <PreviewContainer
      title="Kanban Board"
      variants={LAYOUTS}
      activeVariant={layout}
      onVariantChange={(next) => setLayout(next as DemoLayout)}
      colors={DEFAULT_COLORS}
      activeColor={color}
      onColorChange={(next) => setColor(next as DemoColor)}
      extraControls={extraControls}
      align="start"
    >
      <div className="w-full min-w-0 max-w-5xl mx-auto text-left text-foreground">
        {/* Board Header */}
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 mb-5",
            variant === "link" && "pb-3 border-b border-border",
            theme === "futuristic" && "pb-3 border-b border-dashed border-border"
          )}
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className={cn("size-2 rounded-full shrink-0", c.dot)} aria-hidden="true" />
              <h3
                className={cn(
                  "font-semibold text-base tracking-tight",
                  variant === "link" && cn("underline underline-offset-4", c.accentText),
                  theme === "futuristic" && "font-mono uppercase tracking-wider text-sm"
                )}
              >
                Product launch
              </h3>
              <span
                className={cn(
                  "px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider",
                  s.control,
                  variant === "outline" ? c.badgeOutline : variant === "link" ? c.accentText : c.badgeSolid
                )}
              >
                {tasks.length} tasks
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Drag a card, change its status, or add a sample task.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addSampleTask(0)}
              className={cn(
                "inline-flex gap-1.5 items-center text-xs font-medium px-3 py-2 transition-colors cursor-pointer",
                s.control,
                variant === "link"
                  ? cn("underline underline-offset-4 bg-transparent", c.accentText)
                  : variant === "outline"
                    ? cn("border bg-transparent hover:bg-muted/50", c.accentBorder, c.accentText)
                    : variant === "ghost"
                      ? cn("bg-transparent hover:bg-muted/60", c.accentText)
                      : c.accentBg
              )}
            >
              <Plus size={13} />
              <span>Add task</span>
            </button>
            <button
              type="button"
              onClick={() => setTasks(INITIAL_TASKS)}
              className={cn(
                "inline-flex gap-1.5 items-center text-xs px-3 py-2 transition-colors cursor-pointer",
                s.control,
                variant === "link"
                  ? "underline underline-offset-4 text-muted-foreground hover:text-foreground"
                  : theme === "brutal"
                    ? "border-2 border-foreground bg-background hover:bg-muted"
                    : "border border-border bg-background hover:bg-muted"
              )}
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Lanes Grid */}
        <div
          className={cn("grid grid-cols-1 md:grid-cols-3 overflow-x-auto pb-2", sp.grid)}
          style={{ gridTemplateColumns: "repeat(3, minmax(210px, 1fr))" }}
        >
          {LANES.map((lane, column) => {
            const laneTasks = tasks.filter((t) => t.lane === column);
            const isMinimal = layout === "minimal";
            return (
              <section
                key={lane}
                aria-label={lane}
                style={halftoneStyle}
                onDragOver={(event) => {
                  if (dragged !== null) event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragged !== null) move(dragged, column);
                }}
                className={getLaneClass(isMinimal)}
              >
                <h4
                  className={cn(
                    "flex items-center gap-2 px-1 py-1 text-sm font-medium",
                    layout === "enterprise" && "pb-2 mb-1 border-b border-border/70",
                    variant === "link" && "underline underline-offset-4",
                    theme === "futuristic" && "font-mono text-xs uppercase tracking-wider"
                  )}
                >
                  <span
                    className={cn(
                      "size-2 rounded-full shrink-0",
                      color === "default" ? LANE_DOTS[column] : c.dot
                    )}
                  />
                  <span className="truncate">{lane}</span>
                  <span
                    className={cn(
                      "ml-auto text-[11px] font-mono tabular-nums px-1.5 py-0.5",
                      s.control,
                      variant === "ghost" || isMinimal
                        ? "text-muted-foreground"
                        : c.accentSoft
                    )}
                  >
                    {laneTasks.length}
                  </span>
                </h4>

                {laneTasks.map((task) => (
                  <article
                    key={task.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", task.title);
                      setDragged(task.id);
                    }}
                    onDragEnd={() => setDragged(null)}
                    className={getCardClass()}
                  >
                    {layout === "compact" ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <GripVertical size={13} className="text-muted-foreground shrink-0" />
                          <p className="text-xs font-medium truncate">{task.title}</p>
                        </div>
                        <span
                          className={cn(
                            "grid size-5 place-items-center rounded-full text-[9px] font-medium shrink-0",
                            c.accentSoft
                          )}
                        >
                          {task.owner}
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span
                            className={cn(
                              "font-mono text-[10px] uppercase tracking-wider",
                              layout === "enterprise" && cn("px-1.5 py-0.5", s.control, c.accentSoft)
                            )}
                          >
                            {task.label}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {layout === "enterprise" && (
                              <span
                                className={cn(
                                  "text-[10px] font-mono",
                                  task.priority === "High"
                                    ? "text-rose-600 dark:text-rose-400"
                                    : task.priority === "Med"
                                      ? "text-amber-600 dark:text-amber-400"
                                      : "text-muted-foreground"
                                )}
                              >
                                {task.priority}
                              </span>
                            )}
                            <GripVertical size={14} />
                          </div>
                        </div>
                        <p
                          className={cn(
                            "my-3 text-sm font-medium leading-snug",
                            variant === "link" && "underline underline-offset-4 decoration-border"
                          )}
                        >
                          {task.title}
                        </p>
                        <div className="flex items-center justify-between gap-1">
                          <select
                            aria-label={"Move " + task.title}
                            value={column}
                            onChange={(event) => move(task.id, Number(event.target.value))}
                            className={cn(
                              "border border-border bg-background px-1.5 py-1 text-xs cursor-pointer",
                              s.control
                            )}
                          >
                            {LANES.map((name, j) => (
                              <option key={name} value={j}>
                                {name}
                              </option>
                            ))}
                          </select>
                          <span
                            className={cn(
                              "grid size-6 place-items-center rounded-full text-[10px] font-medium shrink-0",
                              variant === "solid" ? c.accentSoft : "bg-muted text-foreground"
                            )}
                          >
                            {task.owner}
                          </span>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      </div>
    </PreviewContainer>
  );
}
