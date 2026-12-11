"use client";

import React, { useState } from "react";
import { Code2, RotateCcw } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
  CardBadge,
  type CardColor,
  type CardVariant,
  type CardTheme,
  type CardShape,
  type CardSpacing,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Code } from "@/components/ui/typography";
import { CodeBlock } from "@/components/shared/codeBlock";
import { cn } from "@/lib/utils";

const VARIANTS: CardVariant[] = ["solid", "outline", "ghost", "link"];
const THEMES: CardTheme[] = ["default", "modern", "clean", "futuristic", "brutal", "halftone"];
const SHAPES: CardShape[] = ["default", "square", "rounded", "sharp"];
const SPACINGS: CardSpacing[] = ["default", "2x", "4x", "6x", "8x"];

const COLORS: { key: CardColor; label: string; dot: string }[] = [
  { key: "default", label: "default", dot: "bg-foreground" },
  { key: "blue", label: "blue", dot: "bg-blue-600" },
  { key: "emerald", label: "emerald", dot: "bg-emerald-500" },
  { key: "rose", label: "rose", dot: "bg-rose-500" },
  { key: "amber", label: "amber", dot: "bg-amber-500" },
  { key: "violet", label: "violet", dot: "bg-violet-600" },
  { key: "indigo", label: "indigo", dot: "bg-indigo-600" },
  { key: "sky", label: "sky", dot: "bg-sky-500" },
  { key: "slate", label: "slate", dot: "bg-slate-600" },
  { key: "orange", label: "orange", dot: "bg-orange-500" },
];

const inlineCodeClass =
  "font-mono-label text-[0.85em] font-medium px-1 py-0.5 rounded-md bg-muted/80 text-foreground border border-border/60";

function SegmentedPropertyRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-6 py-3.5 border-b border-border/50">
      <div className="w-24 shrink-0 font-mono-label text-xs font-medium uppercase tracking-wider text-foreground/65">
        {label}
      </div>
      <div
        role="group"
        aria-label={label}
        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border/60 bg-muted/40 p-1 w-fit max-w-full"
      >
        {options.map((item) => {
          const active = value === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item)}
              className={cn(
                "inline-flex items-center justify-center h-8 px-3.5 text-[13px] font-medium rounded-lg transition-all duration-150 ease-out active:scale-[0.98] capitalize whitespace-nowrap",
                active
                  ? "bg-foreground text-background"
                  : "text-foreground/70 hover:text-foreground hover:bg-background/60"
              )}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DocsThemePlayground() {
  const [variant, setVariant] = useState<CardVariant>("outline");
  const [color, setColor] = useState<CardColor>("default");
  const [theme, setTheme] = useState<CardTheme>("default");
  const [shape, setShape] = useState<CardShape>("default");
  const [spacing, setSpacing] = useState<CardSpacing>("4x");
  const [showCode, setShowCode] = useState(false);

  const badgeVariant = variant === "link" ? "outline" : variant;
  const isDefault =
    variant === "outline" &&
    color === "default" &&
    theme === "default" &&
    shape === "default" &&
    spacing === "4x";

  const resetAll = () => {
    setVariant("outline");
    setColor("default");
    setTheme("default");
    setShape("default");
    setSpacing("4x");
  };

  const snippet = `<Card variant="${variant}" color="${color}" theme="${theme}" shape="${shape}" spacing="${spacing}">
  <CardHeader>
    <CardBadge tone="primary">${theme}</CardBadge>
    <CardTitle>Cohesive by default</CardTitle>
    <CardDescription>
      Card, Button, and Badge adapt together with zero extra CSS overrides.
    </CardDescription>
  </CardHeader>
  <CardFooter className="flex-wrap justify-between">
    <Button variant="${variant}" color="${color}" shape="${shape}" spacing="${spacing}">
      Primary Action
    </Button>
    <Badge variant="${badgeVariant}" color="${color}" shape="${shape}" spacing="2x">
      ${variant}
    </Badge>
  </CardFooter>
</Card>`;

  return (
    <div className="rounded-2xl border border-border/70 bg-card overflow-hidden">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 sm:px-7 py-4 border-b border-border/60 bg-muted/15">
        <div className="space-y-1">
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            Interactive Prop Playground
          </h3>
          <p className="text-sm text-foreground/70">
            Every Future UI component responds to the same shared styling props.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isDefault}
          onClick={resetAll}
        >
          <RotateCcw className="size-3.5 mr-1.5" />
          Reset
        </Button>
      </div>

      {/* Structured Property Inspector */}
      <div className="px-6 sm:px-7 py-2">
        <SegmentedPropertyRow
          label="Variant"
          options={VARIANTS}
          value={variant}
          onChange={setVariant}
        />
        <SegmentedPropertyRow
          label="Theme"
          options={THEMES}
          value={theme}
          onChange={setTheme}
        />
        <SegmentedPropertyRow
          label="Shape"
          options={SHAPES}
          value={shape}
          onChange={setShape}
        />
        <SegmentedPropertyRow
          label="Spacing"
          options={SPACINGS}
          value={spacing}
          onChange={setSpacing}
        />

        {/* Symmetrical 5x2 Color Grid */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-6 py-4">
          <div className="w-24 shrink-0 pt-2 font-mono-label text-xs font-medium uppercase tracking-wider text-foreground/65">
            Color
          </div>
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {COLORS.map((item) => {
              const active = color === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-label={`Color ${item.key}`}
                  aria-pressed={active}
                  onClick={() => setColor(item.key)}
                  className={cn(
                    "inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-[13px] font-mono-label transition-all duration-150 ease-out active:scale-[0.98]",
                    active
                      ? "border-foreground bg-foreground text-background font-medium"
                      : "border-border/70 bg-background text-foreground/80 hover:text-foreground hover:border-foreground/40"
                  )}
                >
                  <span
                    className={cn(
                      "size-2.5 rounded-full shrink-0",
                      item.dot,
                      active && "ring-1 ring-background/30",
                      active && item.key === "default" && "bg-background"
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Preview Stage */}
      <div className="border-t border-border/60 bg-muted/20 bg-[radial-gradient(hsl(var(--border)/0.45)_1px,transparent_1px)] [background-size:18px_18px] p-6 sm:p-10 flex flex-col items-center justify-center gap-6">
        <Card
          variant={variant}
          color={color}
          theme={theme}
          shape={shape}
          spacing={spacing}
          className="w-full max-w-md"
        >
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardBadge tone="primary">{theme}</CardBadge>
              <span className="font-mono-label text-xs text-muted-foreground">
                {color} · {shape}
              </span>
            </div>
            <CardTitle>Cohesive by default</CardTitle>
            <CardDescription className="text-[15px] leading-relaxed">
              Card, Button, and Badge adapt together with zero extra CSS overrides.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex-wrap justify-between gap-3">
            <Button
              variant={variant}
              color={color}
              shape={shape}
              spacing={spacing}
              className={variant === "link" ? "underline" : undefined}
            >
              Primary Action
            </Button>
            <Badge variant={badgeVariant} color={color} shape={shape} spacing="2x">
              {variant}
            </Badge>
          </CardFooter>
        </Card>

        <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/90 px-4 py-3 backdrop-blur-sm">
          <span className="text-sm text-foreground/80">
            Override with <Code className={inlineCodeClass}>className</Code> or{" "}
            <Code className={inlineCodeClass}>customColor</Code>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowCode((v) => !v)}
          >
            <Code2 className="size-4 mr-1.5" />
            {showCode ? "Hide JSX" : "View JSX"}
          </Button>
        </div>

        {showCode && (
          <div className="w-full">
            <CodeBlock
              language="tsx"
              filename="Example.tsx"
              className="shadow-none border-border/60"
              code={snippet}
            />
          </div>
        )}
      </div>
    </div>
  );
}
