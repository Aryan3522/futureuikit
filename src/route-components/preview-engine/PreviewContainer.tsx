"use client";

import { PreviewChoice } from "./PreviewChoice";
import React from "react";
import styles from "./preview.module.css";
import { useStyleControls } from "./preview-styles";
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
  const styleControls = useStyleControls();
  const showControls =
    mode === "playground" &&
    Boolean(
      (variants && variants.length > 0) ||
        (colors && colors.length > 0) ||
        styleControls || extraControls
    );

  return (
    <div data-preview-mode={mode}
      className={cn(
        "flex w-full min-w-0 flex-col bg-background font-sans text-sm leading-5 text-foreground antialiased",
        mode === "playground" && "divide-y divide-border/60",
        className
      )}
    >
      {/* Inline Customization Controls — rendered ONLY inside the dedicated Playground studio window */}
      {showControls && (
        <div className={cn(styles.controls, "flex w-full shrink-0 flex-col gap-4 bg-muted/15 p-4 sm:p-6")}>
          {variants && variants.length > 0 && onVariantChange && (
            <PreviewChoice label={variantLabel} values={variants} active={activeVariant} onChange={onVariantChange} />
          )}
          {colors && colors.length > 0 && onColorChange && (
            <PreviewChoice label="Color" values={colors.map(c => c.name)} active={activeColor}
              onChange={onColorChange} swatch={name => (
                <span aria-hidden className={cn("size-3 shrink-0 rounded-full", colors.find(c => c.name === name)?.class,
                  name === "default" && "border border-border bg-foreground")} />
              )} />
          )}
          {styleControls}
          {extraControls && (
            <div className="w-full flex flex-col gap-4">{extraControls}</div>
          )}
        </div>
      )}

      {/* Normal inline preview container (no portaled/sliding BrowserWindow) */}
      <div
        ref={scrollRef}
        className={cn(
          "relative flex w-full min-w-0 flex-col overflow-x-auto bg-background p-4 sm:p-6",
          mode === "example" ? "min-h-52" : "min-h-[360px] sm:min-h-[420px]",
          align === "center"
            ? "items-center justify-center"
            : "items-start justify-start",
          canvasClassName,
          contentClassName
        )}
      >
        <div
          className={cn(
            "flex w-full min-w-0 flex-col",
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
