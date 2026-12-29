"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  Home,
  Layers,
  Loader2,
  MousePointerClick,
  Search,
  Settings,
  Sparkles,
  Terminal,
  Type,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ComponentItem } from "@/types";

function renderMicroDemo(item: ComponentItem) {
  const s = item.slug.toLowerCase();
  const t = item.type.toLowerCase();

  // ── Buttons & Actions ──
  if (s.includes("upload")) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-foreground/30 bg-background/80 px-5 py-3">
        <Upload className="h-4 w-4 text-primary" />
        <span className="h-1.5 w-16 rounded-full bg-foreground/25" />
      </div>
    );
  }
  if (s.includes("button") || s === "glowy" || s === "primary" || t === "button") {
    return (
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[11px] font-medium border",
            s.includes("clay") || s.includes("skeuo")
              ? "bg-muted text-foreground border-border border-b-[3px] border-b-foreground/25"
              : s.includes("minimal")
              ? "bg-transparent text-foreground border-border"
              : s.includes("glow") || s === "glowy"
              ? "bg-primary/15 text-primary border-primary/50"
              : "bg-foreground text-background border-foreground"
          )}
        >
          <MousePointerClick className="h-3 w-3 opacity-80" />
          <span>{s.includes("primary") ? "Primary" : s.includes("clay") ? "Action" : "Button"}</span>
        </span>
      </div>
    );
  }

  // ── Forms & Inputs ──
  if (s.includes("otp")) {
    return (
      <div className="flex items-center gap-1.5">
        {["4", "8", "2", "•"].map((ch, i) => (
          <span
            key={i}
            className={cn(
              "h-8 w-7 rounded-md border font-mono text-xs font-semibold flex items-center justify-center bg-background",
              i === 3 ? "border-primary text-primary" : "border-border text-foreground"
            )}
          >
            {ch}
          </span>
        ))}
      </div>
    );
  }
  if (s.includes("switch")) {
    return (
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-6 w-11 items-center justify-end rounded-full bg-primary p-0.5">
          <span className="h-5 w-5 rounded-full bg-primary-foreground" />
        </span>
        <span className="inline-flex h-6 w-11 items-center justify-start rounded-full border border-border bg-muted p-0.5">
          <span className="h-5 w-5 rounded-full bg-foreground/60" />
        </span>
      </div>
    );
  }
  if (s.includes("slider")) {
    return (
      <div className="relative h-1.5 w-32 rounded-full bg-muted border border-border/50">
        <span className="absolute inset-y-0 left-0 w-3/5 rounded-full bg-primary" />
        <span className="absolute top-1/2 left-3/5 -translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-background border-2 border-primary" />
      </div>
    );
  }
  if (s.includes("checkbox") || s.includes("radio")) {
    const isRadio = s.includes("radio");
    return (
      <div className="flex flex-col gap-2">
        {[true, false].map((on, i) => (
          <div key={i} className="flex items-center gap-2">
            <span
              className={cn(
                "h-4 w-4 border flex items-center justify-center",
                isRadio ? "rounded-full" : "rounded-[4px]",
                on ? "border-primary bg-primary/15" : "border-border bg-background"
              )}
            >
              {on && (
                <span
                  className={cn(
                    "bg-primary",
                    isRadio ? "h-2 w-2 rounded-full" : "h-2 w-2 rounded-[2px]"
                  )}
                />
              )}
            </span>
            <span className={cn("h-1.5 rounded-full bg-foreground/25", i === 0 ? "w-16" : "w-12")} />
          </div>
        ))}
      </div>
    );
  }
  if (s.includes("search")) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-3 py-2 w-40">
        <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <Search className="h-3 w-3" /> Search…
        </span>
        <span className="rounded border border-border bg-muted px-1 font-mono text-[9px] text-muted-foreground">
          ⌘K
        </span>
      </div>
    );
  }
  if (s.includes("select") || s.includes("dropdown") || s.includes("combobox") || s.includes("context-menu")) {
    return (
      <div className="w-32 space-y-1.5">
        <div className="flex items-center justify-between rounded-md border border-border bg-background px-2.5 py-1.5">
          <span className="h-1.5 w-12 rounded-full bg-foreground/40" />
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </div>
        <div className="rounded-md border border-border bg-background p-1 space-y-1">
          <div className="h-3.5 rounded-sm bg-muted/80" />
          <div className="h-3 rounded-sm bg-transparent" />
        </div>
      </div>
    );
  }
  if (s.includes("input") || s.includes("textarea") || s.includes("form") || s.includes("filter") || s.includes("label")) {
    return (
      <div className="w-36 space-y-2">
        <span className="block h-1.5 w-10 rounded-full bg-foreground/40" />
        <div className="h-7 rounded-md border border-border bg-background px-2.5 flex items-center">
          <span className="h-1.5 w-16 rounded-full bg-foreground/20" />
        </div>
      </div>
    );
  }

  // ── Navigation ──
  if (s.includes("dock")) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-muted-foreground">
        <Home className="h-3.5 w-3.5 text-foreground" />
        <Search className="h-3.5 w-3.5" />
        <Layers className="h-3.5 w-3.5 text-primary" />
        <Settings className="h-3.5 w-3.5" />
      </div>
    );
  }
  if (s.includes("command")) {
    return (
      <div className="w-36 rounded-lg border border-border bg-background overflow-hidden">
        <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-border/70">
          <Command className="h-3 w-3 text-muted-foreground" />
          <span className="font-mono text-[9px] text-muted-foreground">⌘K</span>
        </div>
        <div className="p-1.5 space-y-1">
          <div className="h-3.5 rounded bg-muted/80" />
          <div className="h-3 rounded" />
        </div>
      </div>
    );
  }
  if (s.includes("tabs") || s.includes("toggle-group")) {
    return (
      <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/60 p-1 text-[10px] font-medium">
        <span className="rounded-md border border-border bg-background px-2.5 py-1 text-foreground">Tab 1</span>
        <span className="px-2.5 py-1 text-muted-foreground">Tab 2</span>
      </div>
    );
  }
  if (s.includes("pagination")) {
    return (
      <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2 py-1.5 font-mono text-[10px]">
        <ChevronLeft className="h-3 w-3 text-muted-foreground" />
        <span className="h-5 w-5 rounded bg-foreground text-background flex items-center justify-center font-semibold">1</span>
        <span className="px-1.5 text-muted-foreground">2</span>
        <span className="px-1.5 text-muted-foreground">3</span>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
      </div>
    );
  }
  if (s.includes("breadcrumb") || s.includes("stepper")) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 font-mono text-[10px] text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-primary" />
        <span className="h-px w-4 bg-primary/60" />
        <span className="h-2 w-2 rounded-full bg-foreground/70" />
        <span className="h-px w-4 bg-border" />
        <span className="h-2 w-2 rounded-full bg-border" />
      </div>
    );
  }
  if (s.includes("navbar") || s.includes("menubar") || s.includes("sidebar") || s.includes("menu")) {
    return (
      <div className="w-40 rounded-lg border border-border bg-background p-2 flex items-center justify-between">
        <span className="h-3 w-3 rounded bg-primary" />
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-6 rounded-full bg-foreground/30" />
          <span className="h-1.5 w-6 rounded-full bg-foreground/20" />
          <span className="h-1.5 w-6 rounded-full bg-foreground/20" />
        </div>
      </div>
    );
  }

  // ── Applications & Editors ──
  if (s.includes("ai-chat")) {
    return (
      <div className="w-36 space-y-2">
        <div className="ml-auto w-20 rounded-md bg-foreground/10 px-2 py-1">
          <span className="block h-1.5 w-full rounded-full bg-foreground/35" />
        </div>
        <div className="w-28 rounded-md border border-border bg-background px-2 py-1.5 space-y-1">
          <span className="block h-1.5 w-3/4 rounded-full bg-primary/60" />
          <span className="block h-1.5 w-full rounded-full bg-foreground/15" />
        </div>
      </div>
    );
  }
  if (s.includes("terminal") || s.includes("kbd")) {
    return (
      <div className="w-36 rounded-lg border border-border bg-background overflow-hidden">
        <div className="flex gap-1 px-2.5 py-1.5 border-b border-border/70">
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
        </div>
        <div className="p-2.5 space-y-1.5 font-mono text-[9px] text-muted-foreground">
          <div className="flex items-center gap-1 text-foreground">
            <Terminal className="h-2.5 w-2.5 text-primary" /> $ init
          </div>
          <span className="block h-1 w-16 rounded-full bg-primary/50" />
        </div>
      </div>
    );
  }
  if (s.includes("workflow") || s.includes("kanban")) {
    return (
      <div className="flex items-center gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn(
              "h-10 w-10 rounded-lg border bg-background p-1.5 flex flex-col justify-between",
              i === 1 ? "border-primary/60" : "border-border"
            )}
          >
            <span className={cn("h-1.5 w-5 rounded-full", i === 1 ? "bg-primary" : "bg-foreground/30")} />
            <span className="h-1 w-full rounded-full bg-foreground/15" />
          </div>
        ))}
      </div>
    );
  }

  // ── Loaders & Progress ──
  if (s.includes("progress")) {
    return (
      <div className="w-32 space-y-1.5">
        <div className="h-2 w-full rounded-full bg-muted overflow-hidden border border-border/50">
          <div className="h-full w-2/3 rounded-full bg-primary" />
        </div>
        <div className="flex justify-between font-mono text-[9px] text-muted-foreground">
          <span>Loading</span><span>68%</span>
        </div>
      </div>
    );
  }
  if (s.includes("skeleton")) {
    return (
      <div className="flex items-center gap-2.5 w-36 rounded-lg border border-border bg-background p-2.5">
        <span className="h-7 w-7 rounded-full bg-muted shrink-0" />
        <div className="flex-1 space-y-1.5">
          <span className="block h-1.5 w-3/4 rounded-full bg-foreground/20" />
          <span className="block h-1.5 w-1/2 rounded-full bg-muted" />
        </div>
      </div>
    );
  }
  if (t.includes("loader") || s.includes("loader") || s.includes("boxy")) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="h-5 w-5 text-primary opacity-85" />
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="h-2 w-2 rounded-full bg-primary/60" />
          <span className="h-2 w-2 rounded-full bg-primary/30" />
        </div>
      </div>
    );
  }

  // ── Typography ──
  if (t.includes("typography") || s.includes("text") || s.includes("typing") || s.includes("highlight") || s.includes("reveal")) {
    return (
      <div className="flex flex-col items-center gap-1.5">
        <Type className="h-5 w-5 text-primary" />
        <span className="font-display text-lg font-semibold tracking-tight text-foreground">
          Aa Bb
        </span>
      </div>
    );
  }

  // ── Feedback / Alert / Modal / Toast ──
  if (s.includes("toast") || s.includes("sonner") || s.includes("alert")) {
    return (
      <div className="flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2 w-36">
        <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
        <div className="space-y-1 flex-1">
          <span className="block h-1.5 w-14 rounded-full bg-foreground/45" />
          <span className="block h-1 w-full rounded-full bg-foreground/15" />
        </div>
      </div>
    );
  }

  // ── Carousel / Marquee / Slider ──
  if (s.includes("carousel") || s.includes("marquee") || s.includes("slider")) {
    return (
      <div className="flex flex-col items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-9 w-7 rounded-md border border-border/60 bg-background/60" />
          <span className="h-11 w-16 rounded-md border border-primary/50 bg-background" />
          <span className="h-9 w-7 rounded-md border border-border/60 bg-background/60" />
        </div>
        <div className="flex gap-1">
          <span className="h-1 w-3 rounded-full bg-primary" />
          <span className="h-1 w-1 rounded-full bg-border" />
          <span className="h-1 w-1 rounded-full bg-border" />
        </div>
      </div>
    );
  }

  // ── Calendar / Date ──
  if (s.includes("calendar") || s.includes("date")) {
    return (
      <div className="rounded-lg border border-border bg-background p-2 space-y-1.5">
        <span className="block h-1.5 w-10 rounded-full bg-foreground/50" />
        <div className="grid grid-cols-5 gap-1">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className={cn("h-2.5 w-2.5 rounded-[2px]", i === 6 ? "bg-primary" : "bg-muted")} />
          ))}
        </div>
      </div>
    );
  }

  // ── Layout / Bento / Pricing / Table / Card ──
  if (s.includes("bento")) {
    return (
      <div className="grid grid-cols-3 gap-1.5 w-36">
        <span className="col-span-2 h-8 rounded-md border border-primary/40 bg-background" />
        <span className="h-8 rounded-md border border-border bg-background" />
        <span className="h-7 rounded-md border border-border bg-background" />
        <span className="col-span-2 h-7 rounded-md border border-border bg-background" />
      </div>
    );
  }
  if (s.includes("pricing") || s.includes("table") || s.includes("stats")) {
    return (
      <div className="w-36 rounded-lg border border-border bg-background p-2 space-y-1.5">
        <div className="flex justify-between gap-2 pb-1 border-b border-border/60">
          <span className="h-1.5 w-10 rounded-full bg-foreground/45" />
          <span className="h-1.5 w-6 rounded-full bg-primary/70" />
        </div>
        <span className="block h-1.5 w-full rounded-full bg-muted" />
        <span className="block h-1.5 w-4/5 rounded-full bg-muted" />
      </div>
    );
  }
  if (s.includes("accordion") || s.includes("faq") || s.includes("collapsible")) {
    return (
      <div className="w-36 space-y-1.5">
        <div className="rounded-md border border-border bg-background p-2 space-y-1">
          <div className="flex justify-between items-center">
            <span className="h-1.5 w-16 rounded-full bg-foreground/50" />
            <ChevronDown className="h-2.5 w-2.5 text-muted-foreground" />
          </div>
          <span className="block h-1 w-full rounded-full bg-foreground/15" />
        </div>
        <div className="rounded-md border border-border/70 bg-background/70 px-2 py-1.5 flex justify-between items-center">
          <span className="h-1.5 w-12 rounded-full bg-foreground/30" />
          <ChevronRight className="h-2.5 w-2.5 text-muted-foreground" />
        </div>
      </div>
    );
  }
  if (s.includes("avatar")) {
    return (
      <div className="flex items-center">
        <span className="h-8 w-8 rounded-full border border-border bg-foreground text-background text-[10px] font-mono font-semibold flex items-center justify-center">A</span>
        <span className="-ml-2 h-8 w-8 rounded-full border border-background bg-primary text-primary-foreground text-[10px] font-mono font-semibold flex items-center justify-center">M</span>
        <span className="-ml-2 h-8 w-8 rounded-full border border-border bg-muted text-foreground text-[10px] font-mono font-semibold flex items-center justify-center">+3</span>
      </div>
    );
  }
  if (s.includes("badge")) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="rounded-full bg-foreground px-2.5 py-0.5 font-mono text-[10px] text-background">Default</span>
        <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] text-primary">Accent</span>
      </div>
    );
  }

  // ── Background / 3D / Default fallback ──
  if (t.includes("background") || s.includes("dot") || s.includes("grid") || s.includes("particle")) {
    return (
      <div className="h-14 w-32 rounded-lg border border-border bg-background overflow-hidden flex items-center justify-center">
        <Sparkles className="h-4 w-4 text-primary" />
      </div>
    );
  }

  return (
    <div className="w-36 rounded-xl border border-border bg-background p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="h-2 w-12 rounded-full bg-foreground/45" />
        <span className="h-2 w-2 rounded-full bg-primary" />
      </div>
      <span className="block h-1.5 w-full rounded-full bg-muted" />
      <span className="block h-1.5 w-2/3 rounded-full bg-muted" />
    </div>
  );
}

/**
 * Video-ready preview frame inspired by Magic UI's gallery cards:
 * - If `item.previewVideo` is set, mounts `<video autoplay loop muted playsinline>`
 *   ONLY while visible in/near the viewport via IntersectionObserver (poster fallback).
 * - Otherwise renders a lightweight pure-CSS category demo until videos are added.
 */
export function ComponentCardPreview({
  item,
  compact = false,
  className,
}: {
  item: ComponentItem;
  compact?: boolean;
  className?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!item.previewVideo || !frameRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(frameRef.current);
    return () => io.disconnect();
  }, [item.previewVideo]);

  return (
    <div
      ref={frameRef}
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden bg-muted/25 flex items-center justify-center",
        className
      )}
    >
      {/* Subtle architectural hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground) / 0.04) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.04) 1px, transparent 1px)",
          backgroundSize: compact ? "10px 10px" : "24px 24px",
        }}
      />

      {item.previewVideo ? (
        <>
          {item.previewImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.previewImage}
              alt={`${item.title} preview`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {inView && (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="none"
              poster={item.previewImage}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            >
              <source src={item.previewVideo} />
            </video>
          )}
        </>
      ) : (
        <div
          className={cn(
            "relative z-10 flex items-center justify-center select-none pointer-events-none transition-transform duration-300",
            compact
              ? "scale-[0.42] origin-center"
              : "scale-100 group-hover:scale-[1.03]"
          )}
        >
          {renderMicroDemo(item)}
        </div>
      )}
    </div>
  );
}
