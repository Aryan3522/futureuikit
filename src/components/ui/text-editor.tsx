"use client";

/**
 * @registry-slug text-editor
 * @registry-name Text Editor
 * @registry-description A lightweight live contentEditable text editor with formatting toolbar, word counter, and full Future UI theming.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-dependency lucide-react
 */

import React, { useRef, useState } from "react";
import { Bold, Code2, Italic, List, Quote, Underline } from "lucide-react";
import { cn } from "@/lib/utils";

export type TextEditorColor =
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
export type TextEditorTheme =
  | "default"
  | "modern"
  | "clean"
  | "futuristic"
  | "brutal"
  | "halftone";
export type TextEditorShape = "default" | "square" | "rounded" | "sharp";
export type TextEditorSpacing = "default" | "2x" | "4x" | "6x" | "8x";
export type TextEditorVariant = "solid" | "outline" | "ghost" | "link";

export interface TextEditorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  defaultContent?: string;
  onContentChange?: (html: string) => void;
  compact?: boolean;
  variant?: TextEditorVariant;
  theme?: TextEditorTheme;
  color?: TextEditorColor;
  shape?: TextEditorShape;
  spacing?: TextEditorSpacing;
}

const COLOR_MAP: Record<TextEditorColor, { softBg: string; border: string; text: string; accentDot: string }> = {
  default: { softBg: "bg-muted text-foreground", border: "border-border", text: "text-foreground", accentDot: "bg-foreground" },
  blue: { softBg: "bg-blue-500/12 text-blue-700 dark:text-blue-300", border: "border-blue-500/40", text: "text-blue-600 dark:text-blue-400", accentDot: "bg-blue-600 dark:bg-blue-400" },
  emerald: { softBg: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300", border: "border-emerald-500/40", text: "text-emerald-600 dark:text-emerald-400", accentDot: "bg-emerald-500 dark:bg-emerald-400" },
  rose: { softBg: "bg-rose-500/12 text-rose-700 dark:text-rose-300", border: "border-rose-500/40", text: "text-rose-600 dark:text-rose-400", accentDot: "bg-rose-500 dark:bg-rose-400" },
  amber: { softBg: "bg-amber-500/14 text-amber-800 dark:text-amber-300", border: "border-amber-500/45", text: "text-amber-700 dark:text-amber-400", accentDot: "bg-amber-500 dark:bg-amber-400" },
  violet: { softBg: "bg-violet-500/12 text-violet-700 dark:text-violet-300", border: "border-violet-500/40", text: "text-violet-600 dark:text-violet-400", accentDot: "bg-violet-600 dark:bg-violet-400" },
  indigo: { softBg: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300", border: "border-indigo-500/40", text: "text-indigo-600 dark:text-indigo-400", accentDot: "bg-indigo-600 dark:bg-indigo-400" },
  sky: { softBg: "bg-sky-500/12 text-sky-700 dark:text-sky-300", border: "border-sky-500/40", text: "text-sky-600 dark:text-sky-400", accentDot: "bg-sky-500 dark:bg-sky-400" },
  slate: { softBg: "bg-slate-500/12 text-slate-700 dark:text-slate-300", border: "border-slate-500/40", text: "text-slate-700 dark:text-slate-300", accentDot: "bg-slate-600 dark:bg-slate-300" },
  orange: { softBg: "bg-orange-500/12 text-orange-700 dark:text-orange-300", border: "border-orange-500/45", text: "text-orange-600 dark:text-orange-400", accentDot: "bg-orange-500 dark:bg-orange-400" },
};

const SHAPE_MAP: Record<TextEditorShape, { shell: string; btn: string }> = {
  default: { shell: "rounded-xl", btn: "rounded-md" },
  square: { shell: "rounded-none", btn: "rounded-none" },
  rounded: { shell: "rounded-2xl", btn: "rounded-full" },
  sharp: { shell: "rounded-[2px]", btn: "rounded-[2px]" },
};

const SPACING_MAP: Record<TextEditorSpacing, { shell: string; area: string; toolbar: string }> = {
  default: { shell: "p-4", area: "py-4 px-2 min-h-[180px]", toolbar: "pb-3 gap-1" },
  "2x": { shell: "p-2.5", area: "py-2.5 px-1.5 min-h-[140px]", toolbar: "pb-2 gap-0.5" },
  "4x": { shell: "p-4", area: "py-4 px-2 min-h-[180px]", toolbar: "pb-3 gap-1" },
  "6x": { shell: "p-5", area: "py-5 px-3 min-h-[220px]", toolbar: "pb-3.5 gap-1.5" },
  "8x": { shell: "p-6", area: "py-6 px-4 min-h-[260px]", toolbar: "pb-4 gap-2" },
};

const DEFAULT_TEXT =
  "Start typing directly inside this live editor. Select text and click Bold, Italic, Underline, or List above to format it.";

const countWords = (text: string) => {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

export const TextEditor: React.FC<TextEditorProps> = ({
  defaultContent = DEFAULT_TEXT,
  onContentChange,
  compact = false,
  variant = "solid",
  theme = "default",
  color = "default",
  shape = "default",
  spacing = "default",
  className,
  ...props
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [words, setWords] = useState(() => countWords(defaultContent));
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const tokens = COLOR_MAP[color] ?? COLOR_MAP.default;
  const shapes = SHAPE_MAP[shape] ?? SHAPE_MAP.default;
  const space = SPACING_MAP[spacing] ?? SPACING_MAP.default;

  const isGhost = variant === "ghost";
  const isOutline = variant === "outline";
  const isLink = variant === "link";

  const exec = (cmd: string, label: string, value?: string) => {
    setActiveTool(label);
    editorRef.current?.focus();
    try {
      document.execCommand(cmd, false, value);
      if (editorRef.current) {
        onContentChange?.(editorRef.current.innerHTML);
      }
    } catch {
      // Ignore unsupported execCommand operations in restricted environments
    }
  };

  const tools = [
    { icon: Bold, cmd: "bold", label: "Bold" },
    { icon: Italic, cmd: "italic", label: "Italic" },
    { icon: Underline, cmd: "underline", label: "Underline" },
    { icon: List, cmd: "insertUnorderedList", label: "List" },
    { icon: Quote, cmd: "formatBlock", label: "Quote", value: "blockquote" },
    { icon: Code2, cmd: "formatBlock", label: "Code", value: "pre" },
  ];

  const shellClass = cn(
    "mx-auto w-full overflow-hidden transition-[max-width,border-color,background-color,border-radius,padding] duration-200",
    compact ? "max-w-md" : "max-w-2xl",
    shapes.shell,
    compact ? "p-3" : space.shell,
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
      <div
        className={cn(
          "flex flex-wrap items-center border-b border-border/60",
          compact ? "pb-2 gap-0.5" : space.toolbar
        )}
      >
        {tools.map(({ icon: Icon, cmd, label, value }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={activeTool === label}
            onClick={() => exec(cmd, label, value)}
            className={cn(
              "inline-flex items-center justify-center border transition-colors cursor-pointer",
              compact ? "h-7 w-7" : "h-8 w-8",
              shapes.btn,
              activeTool === label
                ? cn(tokens.softBg, tokens.border)
                : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
          </button>
        ))}

        <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
          <span className={cn("h-1.5 w-1.5 rounded-full", tokens.accentDot)} />
          {words} {words === 1 ? "word" : "words"}
        </span>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => {
          const text = e.currentTarget.innerText.trim();
          setWords(countWords(text));
          onContentChange?.(e.currentTarget.innerHTML);
        }}
        className={cn(
          "text-foreground leading-relaxed focus:outline-none select-text",
          "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-muted-foreground",
          "[&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_pre]:overflow-x-auto",
          "[&_ul]:list-disc [&_ul]:pl-5",
          compact ? "py-2.5 px-1 min-h-[120px] text-xs" : cn(space.area, "text-sm"),
          shapes.btn
        )}
      >
        {defaultContent}
      </div>
    </div>
  );
};

TextEditor.displayName = "TextEditor";

export default TextEditor;
