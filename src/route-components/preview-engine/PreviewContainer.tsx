"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { usePreviewMode } from "./preview-context";

export const DEFAULT_COLORS = [
  { name: "default", class: "bg-black dark:bg-white" },
  { name: "blue", class: "bg-blue-500" },
  { name: "emerald", class: "bg-emerald-500" },
  { name: "rose", class: "bg-rose-500" },
  { name: "amber", class: "bg-amber-500" },
  { name: "violet", class: "bg-violet-500" },
  { name: "indigo", class: "bg-indigo-500" },
  { name: "sky", class: "bg-sky-500" },
  { name: "slate", class: "bg-slate-500" },
  { name: "orange", class: "bg-orange-500" },
] as const;

export interface PreviewContainerProps {
  title: string;
  description?: string;
  variantLabel?: string;
  variants?: readonly string[];
  activeVariant?: string;
  onVariantChange?: (variant: any) => void;
  colors?: readonly { name: string; class: string }[];
  activeColor?: string;
  onColorChange?: (color: any) => void;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  isVirtualScreen?: boolean;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  canvasClassName?: string;
  extraControls?: React.ReactNode;
  align?: "center" | "start";
}

export const PreviewContainer: React.FC<PreviewContainerProps> = ({
  variantLabel = "Layout Variant",
  variants,
  activeVariant,
  onVariantChange,
  colors,
  activeColor,
  onColorChange,
  children,
  className,
  contentClassName,
  scrollRef,
  canvasClassName,
  extraControls,
  align = "center",
}) => {
  const mode = usePreviewMode();
  const showControls =
    mode === "playground" &&
    Boolean(
      (variants && variants.length > 0) ||
        (colors && colors.length > 0) ||
        extraControls
    );

  return (
    <div
      className={cn(
        "w-full flex flex-col bg-background",
        mode === "playground" && "divide-y divide-border/60",
        className
      )}
    >
      {/* Inline Customization Controls — rendered ONLY inside the dedicated Playground studio window */}
      {showControls && (
        <div className="flex flex-col gap-5 w-full shrink-0 p-5 sm:p-6 bg-muted/15">
          {variants && variants.length > 0 && onVariantChange && (
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                {variantLabel}
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => onVariantChange(variant)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer",
                      activeVariant === variant
                        ? "bg-background text-foreground ring-1 ring-border"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                    )}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          )}

          {colors && colors.length > 0 && onColorChange && (
            <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
              <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
                Color Theme
              </span>
              <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => onColorChange(c.name)}
                    className={cn(
                      "inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-mono transition-colors border cursor-pointer",
                      activeColor === c.name
                        ? "bg-background text-foreground border-border font-medium"
                        : "bg-transparent text-muted-foreground border-transparent hover:text-foreground hover:bg-muted/50"
                    )}
                    title={`color="${c.name}"`}
                  >
                    <span
                      className={cn(
                        "w-3 h-3 rounded-full shrink-0",
                        c.class,
                        c.name === "default" && "border border-border bg-foreground"
                      )}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {extraControls && (
            <div className="w-full flex flex-col gap-5">{extraControls}</div>
          )}
        </div>
      )}

      {/* Normal inline preview container (no portaled/sliding BrowserWindow) */}
      <div
        ref={scrollRef}
        className={cn(
          "relative w-full min-h-[360px] sm:min-h-[420px] flex flex-col p-6 sm:p-8 overflow-x-auto bg-background",
          align === "center"
            ? "items-center justify-center"
            : "items-start justify-start",
          canvasClassName,
          contentClassName
        )}
      >
        <div
          className={cn(
            "w-full flex flex-col",
            align === "center"
              ? "items-center justify-center"
              : "items-start justify-start"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default PreviewContainer;
