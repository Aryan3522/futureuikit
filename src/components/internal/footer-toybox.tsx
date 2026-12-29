"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Home,
  Layers,
  Lock,
  Search,
  Settings,
  Sparkles,
  Star,
  Terminal,
  Upload,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ToyKind =
  | "btn-solid"
  | "btn-primary"
  | "btn-outline"
  | "btn-ghost"
  | "btn-link"
  | "btn-pill"
  | "btn-clay"
  | "btn-upload"
  | "btn-star"
  | "pill"
  | "pill-primary"
  | "pill-status"
  | "dock"
  | "menubar"
  | "tabs"
  | "breadcrumb"
  | "pagination"
  | "stepper"
  | "dropdown"
  | "sidebar-item"
  | "input"
  | "otp"
  | "select"
  | "switch-on"
  | "switch-off"
  | "checkbox"
  | "radio"
  | "slider"
  | "toggle-group"
  | "search-bar"
  | "carousel"
  | "avatar"
  | "avatar-group"
  | "progress"
  | "skeleton"
  | "loader"
  | "toast"
  | "alert"
  | "mini-card"
  | "calendar"
  | "stat"
  | "tooltip"
  | "keycap"
  | "chip-icon"
  | "dot-primary"
  | "ring";

interface ToyDef {
  id: string;
  kind: ToyKind;
  label?: string;
  icon?: "check" | "lock" | "sparkles" | "terminal" | "layers" | "zap" | "code";
  circle?: boolean;
  scale?: number;
}

const RAW_TOYS: ToyDef[] = [
  // 12 Button Variants
  { id: "btn-deploy", kind: "btn-solid", label: "Deploy" },
  { id: "btn-started", kind: "btn-primary", label: "Get started" },
  { id: "btn-outline", kind: "btn-outline", label: "Button" },
  { id: "btn-ghost", kind: "btn-ghost", label: "Ghost" },
  { id: "btn-link", kind: "btn-link", label: "Read more" },
  { id: "btn-pill", kind: "btn-pill", label: "Ship it" },
  { id: "btn-clay", kind: "btn-clay", label: "Save" },
  { id: "btn-upload", kind: "btn-upload", label: "Upload" },
  { id: "btn-star", kind: "btn-star", label: "Star" },
  { id: "btn-copy", kind: "btn-outline", label: "Copy TSX" },
  { id: "btn-explore", kind: "btn-primary", label: "Explore" },
  { id: "btn-cli", kind: "btn-solid", label: "npx add" },

  // 12 Badges & Pills
  { id: "pill-live", kind: "pill-status", label: "Live" },
  { id: "pill-mit", kind: "pill", label: "MIT" },
  { id: "pill-react", kind: "pill", label: "React 19" },
  { id: "pill-next", kind: "pill", label: "Next 16" },
  { id: "pill-tw", kind: "pill", label: "Tailwind" },
  { id: "pill-ts", kind: "pill", label: "TS" },
  { id: "pill-motion", kind: "pill", label: "Motion" },
  { id: "pill-radix", kind: "pill", label: "Radix" },
  { id: "pill-free", kind: "pill", label: "Free" },
  { id: "pill-new", kind: "pill-primary", label: "New" },
  { id: "pill-zero", kind: "pill", label: "0 kB" },
  { id: "pill-ver", kind: "pill-primary", label: "v0.2.8" },

  // 8 Navigation Components
  { id: "nav-dock", kind: "dock" },
  { id: "nav-menubar", kind: "menubar" },
  { id: "nav-tabs", kind: "tabs" },
  { id: "nav-crumb", kind: "breadcrumb" },
  { id: "nav-page", kind: "pagination" },
  { id: "nav-step", kind: "stepper" },
  { id: "nav-drop", kind: "dropdown", label: "Dropdown" },
  { id: "nav-side", kind: "sidebar-item", label: "Sidebar" },

  // 10 Form & Input Components
  { id: "frm-input", kind: "input", label: "Email…" },
  { id: "frm-otp", kind: "otp" },
  { id: "frm-select", kind: "select", label: "Indigo" },
  { id: "frm-sw-on", kind: "switch-on" },
  { id: "frm-sw-off", kind: "switch-off" },
  { id: "frm-check", kind: "checkbox" },
  { id: "frm-radio", kind: "radio", circle: true },
  { id: "frm-slider", kind: "slider" },
  { id: "frm-toggle", kind: "toggle-group" },
  { id: "frm-search", kind: "search-bar" },

  // 12 Display, Feedback & Data Components
  { id: "dsp-carousel", kind: "carousel" },
  { id: "dsp-avatar", kind: "avatar", circle: true },
  { id: "dsp-avatars", kind: "avatar-group" },
  { id: "dsp-progress", kind: "progress" },
  { id: "dsp-skel", kind: "skeleton" },
  { id: "dsp-loader", kind: "loader" },
  { id: "dsp-toast", kind: "toast" },
  { id: "dsp-alert", kind: "alert" },
  { id: "dsp-card", kind: "mini-card" },
  { id: "dsp-cal", kind: "calendar" },
  { id: "dsp-stat", kind: "stat" },
  { id: "dsp-tip", kind: "tooltip" },

  // 6 Keycaps
  { id: "key-cmd", kind: "keycap", label: "⌘" },
  { id: "key-k", kind: "keycap", label: "K" },
  { id: "key-esc", kind: "keycap", label: "Esc" },
  { id: "key-tab", kind: "keycap", label: "Tab" },
  { id: "key-shift", kind: "keycap", label: "⇧" },
  { id: "key-enter", kind: "keycap", label: "↵" },

  // 8 Icon Chips & Token Shapes
  { id: "chip-check", kind: "chip-icon", icon: "check" },
  { id: "chip-lock", kind: "chip-icon", icon: "lock" },
  { id: "chip-sparkles", kind: "chip-icon", icon: "sparkles" },
  { id: "chip-term", kind: "chip-icon", icon: "terminal" },
  { id: "chip-layers", kind: "chip-icon", icon: "layers" },
  { id: "chip-zap", kind: "chip-icon", icon: "zap" },
  { id: "dot-p1", kind: "dot-primary", circle: true },
  { id: "ring-1", kind: "ring", circle: true },
];

// Deterministic high-contrast sculptural sizing (compact pebbles 0.86× → bold hero boulders 1.99×)
const TOY_DEFS: ToyDef[] = [...RAW_TOYS]
  .map((toy) => {
    const h =
      Math.imul(
        toy.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 13),
        1597334677
      ) >>> 0;
    const bucket = h % 10;
    // Noticeably larger overall with strong contrast between small, medium, large, and hero pieces
    const autoScale =
      bucket <= 2
        ? 0.86 + (h % 10) * 0.01      // 0.86–0.95 compact pebbles
        : bucket <= 5
        ? 1.16 + (h % 16) * 0.01      // 1.16–1.31 medium
        : bucket <= 8
        ? 1.48 + (h % 18) * 0.01      // 1.48–1.65 large
        : 1.82 + (h % 18) * 0.01;     // 1.82–1.99 hero boulders
    return { ...toy, scale: toy.scale ?? Number(autoScale.toFixed(2)) };
  })
  .sort((a, b) => {
    const ha = Math.imul(a.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7), 2654435761) >>> 0;
    const hb = Math.imul(b.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7), 2654435761) >>> 0;
    return ha - hb;
  });

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  rawHw: number; // unscaled DOM half-width (for exact CSS center translation)
  rawHh: number; // unscaled DOM half-height
  scale: number; // visual + physical scale factor
  hw: number;    // scaled collision half-width
  hh: number;    // scaled collision half-height
  br: number;
  mass: number;
  invMass: number;
  invInertia: number;
  circle: boolean;
  // Precomputed once per step/update to avoid redundant trig calls
  c: number;
  s: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  // Per-body sleep state prevents jitter & unprompted falling
  sleeping: boolean;
  sleepFrames: number;
}

function updateCache(b: Body) {
  const c = Math.cos(b.angle);
  const s = Math.sin(b.angle);
  b.c = c;
  b.s = s;
  const ex = b.circle ? b.hw : b.hw * Math.abs(c) + b.hh * Math.abs(s);
  const ey = b.circle ? b.hw : b.hw * Math.abs(s) + b.hh * Math.abs(c);
  b.minX = b.x - ex - GAP_PAD;
  b.maxX = b.x + ex + GAP_PAD;
  b.minY = b.y - ey - GAP_PAD;
  b.maxY = b.y + ey + GAP_PAD;
}

const GAP_PAD = 1.5;

function renderToyVisual(toy: ToyDef) {
  switch (toy.kind) {
    // ── Buttons ──
    case "btn-solid":
      return (
        <span className="inline-flex items-center justify-center rounded-lg bg-foreground px-3 h-7 text-[11px] font-medium text-background border border-foreground whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "btn-primary":
      return (
        <span className="inline-flex items-center justify-center rounded-lg bg-primary px-3 h-7 text-[11px] font-medium text-primary-foreground border border-primary whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "btn-outline":
      return (
        <span className="inline-flex items-center justify-center rounded-lg bg-card px-3 h-7 text-[11px] font-medium text-foreground border border-border whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "btn-ghost":
      return (
        <span className="inline-flex items-center justify-center rounded-lg bg-muted/70 px-3 h-7 text-[11px] font-medium text-foreground/85 border border-border/70 whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "btn-link":
      return (
        <span className="inline-flex items-center justify-center rounded-lg bg-card px-2.5 h-7 text-[11px] font-medium text-primary border border-border/70 underline underline-offset-2 whitespace-nowrap">
          {toy.label} →
        </span>
      );
    case "btn-pill":
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-foreground px-3.5 h-7 text-[11px] font-medium text-background border border-foreground whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "btn-clay":
      return (
        <span className="inline-flex items-center justify-center rounded-xl bg-muted px-3 h-7 text-[11px] font-semibold text-foreground border border-border border-b-2 border-b-foreground/25 whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "btn-upload":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2.5 h-7 text-[11px] font-medium text-foreground border border-dashed border-foreground/40 whitespace-nowrap">
          <Upload className="h-3 w-3 text-primary" />
          <span>{toy.label}</span>
        </span>
      );
    case "btn-star":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2.5 h-7 text-[11px] font-medium text-foreground border border-border whitespace-nowrap">
          <Star className="h-3 w-3 text-primary fill-primary/30" />
          <span>{toy.label}</span>
        </span>
      );

    // ── Pills & Badges ──
    case "pill":
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-card px-2.5 h-6 font-mono text-[10px] font-medium text-foreground border border-border whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "pill-primary":
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-primary/15 px-2.5 h-6 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary border border-primary/35 whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "pill-status":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 h-6 font-mono text-[10px] text-foreground border border-border whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
          <span>{toy.label}</span>
        </span>
      );

    // ── Navigation ──
    case "dock":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 h-8 border border-border text-muted-foreground">
          <Home className="h-3 w-3 text-foreground" />
          <Search className="h-3 w-3" />
          <Layers className="h-3 w-3 text-primary" />
          <Settings className="h-3 w-3" />
        </span>
      );
    case "menubar":
      return (
        <span className="inline-flex items-center gap-2 rounded-lg bg-card px-2.5 h-7 border border-border font-mono text-[10px] text-muted-foreground whitespace-nowrap">
          <span className="text-foreground font-medium">File</span>
          <span>Edit</span>
          <span>View</span>
        </span>
      );
    case "tabs":
      return (
        <span className="inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5 h-7 border border-border text-[10px] font-medium whitespace-nowrap">
          <span className="rounded-md bg-card px-2 h-full inline-flex items-center text-foreground border border-border/70">
            Preview
          </span>
          <span className="px-2 text-muted-foreground">Code</span>
        </span>
      );
    case "breadcrumb":
      return (
        <span className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 h-6 border border-border font-mono text-[10px] text-muted-foreground whitespace-nowrap">
          <span>Docs</span>
          <ChevronRight className="h-2.5 w-2.5" />
          <span className="text-foreground">UI</span>
        </span>
      );
    case "pagination":
      return (
        <span className="inline-flex items-center gap-1 rounded-lg bg-card px-1.5 h-7 border border-border font-mono text-[10px] text-muted-foreground whitespace-nowrap">
          <ChevronLeft className="h-3 w-3" />
          <span className="h-5 w-5 rounded bg-foreground text-background inline-flex items-center justify-center font-semibold">
            1
          </span>
          <span className="px-1">2</span>
          <span className="px-1">3</span>
          <ChevronRight className="h-3 w-3" />
        </span>
      );
    case "stepper":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 h-7 border border-border font-mono text-[9px] font-semibold whitespace-nowrap">
          <span className="h-4 w-4 rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center">
            1
          </span>
          <span className="h-px w-2.5 bg-primary" />
          <span className="h-4 w-4 rounded-full bg-muted text-foreground inline-flex items-center justify-center border border-border">
            2
          </span>
          <span className="h-px w-2.5 bg-border" />
          <span className="h-4 w-4 rounded-full bg-muted text-muted-foreground inline-flex items-center justify-center border border-border">
            3
          </span>
        </span>
      );
    case "dropdown":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2.5 h-7 border border-border text-[11px] font-medium text-foreground whitespace-nowrap">
          <span>{toy.label}</span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </span>
      );
    case "sidebar-item":
      return (
        <span className="inline-flex items-center gap-2 rounded-lg bg-muted/70 px-2.5 h-7 border border-border text-[11px] font-medium text-foreground whitespace-nowrap">
          <span className="h-3 w-0.5 rounded-full bg-primary" />
          <span>{toy.label}</span>
        </span>
      );

    // ── Form & Input ──
    case "input":
      return (
        <span className="inline-flex items-center rounded-lg bg-background px-2.5 h-7 w-[92px] border border-border text-[10px] text-muted-foreground whitespace-nowrap">
          {toy.label}
        </span>
      );
    case "otp":
      return (
        <span className="inline-flex items-center gap-1 rounded-lg bg-card p-1 border border-border">
          {["4", "8", "•", "•"].map((d, i) => (
            <span
              key={i}
              className={cn(
                "h-5 w-4 rounded border font-mono text-[10px] font-semibold inline-flex items-center justify-center",
                i === 2
                  ? "border-primary bg-background text-primary"
                  : "border-border bg-muted/40 text-foreground"
              )}
            >
              {d}
            </span>
          ))}
        </span>
      );
    case "select":
      return (
        <span className="inline-flex items-center justify-between gap-2 rounded-lg bg-background px-2.5 h-7 w-[82px] border border-border text-[11px] text-foreground whitespace-nowrap">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-primary" />
            {toy.label}
          </span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </span>
      );
    case "switch-on":
      return (
        <span className="inline-flex items-center justify-end w-11 h-6 rounded-full bg-primary p-0.5 border border-primary">
          <span className="h-[18px] w-[18px] rounded-full bg-primary-foreground" />
        </span>
      );
    case "switch-off":
      return (
        <span className="inline-flex items-center justify-start w-11 h-6 rounded-full bg-muted p-0.5 border border-border">
          <span className="h-[18px] w-[18px] rounded-full bg-foreground/65" />
        </span>
      );
    case "checkbox":
      return (
        <span className="inline-flex items-center justify-center h-7 w-7 rounded-md bg-primary text-primary-foreground border border-primary">
          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
        </span>
      );
    case "radio":
      return (
        <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-card border-2 border-primary">
          <span className="h-3 w-3 rounded-full bg-primary" />
        </span>
      );
    case "slider":
      return (
        <span className="relative inline-flex items-center w-[86px] h-6 rounded-full bg-card border border-border px-2.5">
          <span className="relative h-1 w-full rounded-full bg-muted">
            <span className="absolute inset-y-0 left-0 w-3/5 rounded-full bg-primary" />
            <span className="absolute top-1/2 left-3/5 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-background border-2 border-primary" />
          </span>
        </span>
      );
    case "toggle-group":
      return (
        <span className="inline-flex items-center rounded-lg bg-card p-0.5 h-7 border border-border font-mono text-[10px] whitespace-nowrap">
          <span className="px-1.5 text-muted-foreground">S</span>
          <span className="px-1.5 h-full inline-flex items-center rounded bg-foreground text-background font-semibold">
            M
          </span>
          <span className="px-1.5 text-muted-foreground">L</span>
        </span>
      );
    case "search-bar":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2.5 h-7 border border-border text-[10px] text-muted-foreground whitespace-nowrap">
          <Search className="h-3 w-3" />
          <span>Search</span>
          <span className="rounded border border-border bg-muted px-1 font-mono text-[9px]">
            ⌘K
          </span>
        </span>
      );

    // ── Display, Feedback & Data ──
    case "carousel":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2 h-7 border border-border">
          <ChevronLeft className="h-3 w-3 text-muted-foreground" />
          <span className="h-1.5 w-3.5 rounded-full bg-primary" />
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
        </span>
      );
    case "avatar":
      return (
        <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary/15 border border-primary/40 font-mono text-[10px] font-semibold text-primary">
          FU
        </span>
      );
    case "avatar-group":
      return (
        <span className="inline-flex items-center rounded-full bg-card px-2 h-7 border border-border">
          <span className="h-5 w-5 rounded-full bg-foreground text-background font-mono text-[8px] font-semibold inline-flex items-center justify-center border border-background">
            A
          </span>
          <span className="-ml-1.5 h-5 w-5 rounded-full bg-primary text-primary-foreground font-mono text-[8px] font-semibold inline-flex items-center justify-center border border-background">
            M
          </span>
          <span className="-ml-1.5 h-5 w-5 rounded-full bg-muted text-foreground font-mono text-[8px] font-semibold inline-flex items-center justify-center border border-border">
            +4
          </span>
        </span>
      );
    case "progress":
      return (
        <span className="inline-flex items-center gap-2 rounded-lg bg-card px-2.5 h-7 border border-border">
          <span className="h-1.5 w-12 rounded-full bg-muted overflow-hidden">
            <span className="block h-full w-2/3 rounded-full bg-primary" />
          </span>
          <span className="font-mono text-[9px] text-foreground tabular-nums">68%</span>
        </span>
      );
    case "skeleton":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2.5 h-7 border border-border">
          <span className="h-3.5 w-3.5 rounded-full bg-muted" />
          <span className="flex flex-col gap-1">
            <span className="h-1 w-9 rounded-full bg-muted-foreground/30" />
            <span className="h-1 w-6 rounded-full bg-muted" />
          </span>
        </span>
      );
    case "loader":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-card px-3 h-7 border border-border">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />
          <span className="h-1.5 w-1.5 rounded-full bg-primary/30" />
        </span>
      );
    case "toast":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2.5 h-7 border border-border text-[10px] font-medium text-foreground whitespace-nowrap">
          <Check className="h-3 w-3 text-emerald-500" />
          <span>Copied!</span>
        </span>
      );
    case "alert":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 h-7 border border-primary/30 text-[10px] font-medium text-primary whitespace-nowrap">
          <Bell className="h-3 w-3" />
          <span>Alert</span>
        </span>
      );
    case "mini-card":
      return (
        <span className="inline-flex flex-col justify-center gap-1 rounded-lg bg-card px-2.5 h-9 w-[74px] border border-border">
          <span className="h-1.5 w-8 rounded-full bg-foreground/70" />
          <span className="h-1 w-full rounded-full bg-muted-foreground/35" />
        </span>
      );
    case "calendar":
      return (
        <span className="inline-grid grid-cols-4 gap-0.5 rounded-lg bg-card p-1.5 border border-border">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-2 w-2 rounded-[2px]",
                i === 5 ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </span>
      );
    case "stat":
      return (
        <span className="inline-flex items-baseline gap-1 rounded-lg bg-card px-2.5 h-7 border border-border font-mono whitespace-nowrap">
          <span className="text-[11px] font-bold text-foreground">91+</span>
          <span className="text-[9px] text-muted-foreground">MIT</span>
        </span>
      );
    case "tooltip":
      return (
        <span className="inline-flex items-center rounded-md bg-foreground px-2 h-6 font-mono text-[9px] font-medium text-background whitespace-nowrap">
          Copy code
        </span>
      );

    // ── Keycaps ──
    case "keycap":
      return (
        <span className="inline-flex items-center justify-center rounded-lg bg-muted px-2 h-8 min-w-[32px] font-mono text-[11px] font-semibold text-foreground border border-border border-b-2 border-b-foreground/25 whitespace-nowrap">
          {toy.label}
        </span>
      );

    // ── Icon Chips & Shapes ──
    case "chip-icon": {
      const Icon =
        toy.icon === "check"
          ? Check
          : toy.icon === "lock"
          ? Lock
          : toy.icon === "sparkles"
          ? Sparkles
          : toy.icon === "terminal"
          ? Terminal
          : toy.icon === "layers"
          ? Layers
          : toy.icon === "zap"
          ? Zap
          : Code2;
      return (
        <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-card border border-border text-primary">
          <Icon className="h-3.5 w-3.5" />
        </span>
      );
    }
    case "dot-primary":
      return <span className="block h-6 w-6 rounded-full bg-primary border border-primary" />;
    case "ring":
      return <span className="block h-7 w-7 rounded-full border-[4px] border-foreground/75 bg-transparent" />;
  }
}

/**
 * Exact 2D OBB (SAT) vs Circle narrowphase contact solver.
 * Returns { nx, ny, pen, cpx, cpy } oriented A -> B, or null if separated.
 */
function collide(a: Body, b: Body) {
  // Ultra-fast AABB broadphase reject (skips ~95% of pairs in 4 comparisons)
  if (a.maxX <= b.minX || b.maxX <= a.minX || a.maxY <= b.minY || b.maxY <= a.minY) {
    return null;
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;

  if (a.circle && b.circle) {
    const distSq = dx * dx + dy * dy;
    const minDist = a.hw + b.hw + GAP_PAD;
    if (distSq >= minDist * minDist) return null;
    const dist = Math.sqrt(distSq);
    const nx = dist > 0.0001 ? dx / dist : 0;
    const ny = dist > 0.0001 ? dy / dist : -1;
    return { nx, ny, pen: minDist - dist, cpx: a.x + nx * a.hw, cpy: a.y + ny * a.hw };
  }

  const cA = a.c;
  const sA = a.s;
  const cB = b.c;
  const sB = b.s;

  const ax0x = cA, ax0y = sA;
  const ax1x = -sA, ax1y = cA;
  const ax2x = cB, ax2y = sB;
  const ax3x = -sB, ax3y = cB;

  let minPen = Infinity;
  let bestNx = 0;
  let bestNy = -1;

  for (let k = 0; k < 4; k++) {
    const ax = k === 0 ? ax0x : k === 1 ? ax1x : k === 2 ? ax2x : ax3x;
    const ay = k === 0 ? ax0y : k === 1 ? ax1y : k === 2 ? ax2y : ax3y;
    const pA = a.circle
      ? a.hw
      : a.hw * Math.abs(ax * cA + ay * sA) + a.hh * Math.abs(-ax * sA + ay * cA);
    const pB = b.circle
      ? b.hw
      : b.hw * Math.abs(ax * cB + ay * sB) + b.hh * Math.abs(-ax * sB + ay * cB);
    const centerProj = dx * ax + dy * ay;
    const pen = pA + pB + GAP_PAD - Math.abs(centerProj);
    if (pen <= 0) return null;
    if (pen < minPen) {
      minPen = pen;
      if (centerProj < 0) {
        bestNx = -ax;
        bestNy = -ay;
      } else {
        bestNx = ax;
        bestNy = ay;
      }
    }
  }

  const supAx = a.circle
    ? a.x + bestNx * a.hw
    : a.x + (cA * (bestNx * cA + bestNy * sA >= 0 ? a.hw : -a.hw) - sA * (-bestNx * sA + bestNy * cA >= 0 ? a.hh : -a.hh));
  const supAy = a.circle
    ? a.y + bestNy * a.hw
    : a.y + (sA * (bestNx * cA + bestNy * sA >= 0 ? a.hw : -a.hw) + cA * (-bestNx * sA + bestNy * cA >= 0 ? a.hh : -a.hh));
  const supBx = b.circle
    ? b.x - bestNx * b.hw
    : b.x - (cB * (bestNx * cB + bestNy * sB >= 0 ? b.hw : -b.hw) - sB * (-bestNx * sB + bestNy * cB >= 0 ? b.hh : -b.hh));
  const supBy = b.circle
    ? b.y - bestNy * b.hw
    : b.y - (sB * (bestNx * cB + bestNy * sB >= 0 ? b.hw : -b.hw) + cB * (-bestNx * sB + bestNy * cB >= 0 ? b.hh : -b.hh));

  return {
    nx: bestNx,
    ny: bestNy,
    pen: minPen,
    cpx: (supAx + supBx) * 0.5,
    cpy: (supAy + supBy) * 0.5,
  };
}

function containInBounds(b: Body, width: number, height: number, restitution: number, friction: number, posOnly: boolean) {
  const c = Math.abs(Math.cos(b.angle));
  const s = Math.abs(Math.sin(b.angle));
  const extX = b.circle ? b.hw : b.hw * c + b.hh * s;
  const extY = b.circle ? b.hw : b.hw * s + b.hh * c;
  const wallPad = 6;

  if (b.x < extX + wallPad) {
    b.x = extX + wallPad;
    if (!posOnly && b.vx < 0) {
      b.vx = -b.vx * restitution;
      b.vy *= friction;
      b.va *= 0.85;
    }
  } else if (b.x > width - extX - wallPad) {
    b.x = width - extX - wallPad;
    if (!posOnly && b.vx > 0) {
      b.vx = -b.vx * restitution;
      b.vy *= friction;
      b.va *= 0.85;
    }
  }

  if (b.y > height - extY - wallPad) {
    b.y = height - extY - wallPad;
    if (!posOnly) {
      if (Math.abs(b.vy) < 45) b.vy = 0;
      else if (b.vy > 0) b.vy = -b.vy * restitution;
      b.vx *= friction;
      b.va *= 0.78;
    }
  } else if (b.y < extY + wallPad) {
    b.y = extY + wallPad;
    if (!posOnly && b.vy < 0) b.vy = -b.vy * restitution;
  }
}

export function FooterToybox({
  containerRef,
  resetSignal,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  resetSignal: number;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const elRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<Body[]>([]);
  const sizeRef = useRef({ width: 1200, height: 800 });
  const dragRef = useRef<{
    idx: number;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    lastX: number;
    lastY: number;
    lastT: number;
    vx: number;
    vy: number;
  } | null>(null);
  const cursorRef = useRef({ x: 0, y: 0, prevX: 0, prevY: 0, active: false });
  const sleepRef = useRef(60);
  const engagedRef = useRef(false);
  const lastScrollRef = useRef(0);
  const lastInteractionRef = useRef(0);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  const measureAndSeed = (width: number, height: number, dropFromAbove: boolean) => {
    const safeW = Math.max(320, width);
    const padX = 16;
    const gap = 8;
    const floorY = height - 8;

    const dims = TOY_DEFS.map((toy, i) => {
      const el = elRefs.current[i];
      const rawW = el && el.offsetWidth > 0 ? el.offsetWidth : 60;
      const rawH = el && el.offsetHeight > 0 ? el.offsetHeight : 28;
      const scale = toy.scale ?? 1;
      return { rawW, rawH, scale, w: rawW * scale, h: rawH * scale, circle: Boolean(toy.circle) };
    });

    // Skyline heightmap (1px buckets) packs varied sizes flush from bottom up — zero floating gaps!
    const mapW = Math.ceil(safeW);
    const skyline = new Float32Array(mapW);
    skyline.fill(floorY);

    let cursorX = padX;
    const bodies: Body[] = [];

    for (let i = 0; i < dims.length; i++) {
      const { rawW, rawH, scale, w, h, circle } = dims[i];
      const hw = w * 0.5;
      const hh = h * 0.5;
      const area = Math.max(300, w * h);
      const mass = area / 1100;
      const inertia = (mass * (w * w + h * h)) / 12;

      if (cursorX + w > safeW - padX && cursorX > padX) {
        cursorX = padX;
      }

      const x = Math.min(safeW - hw - padX, Math.max(hw + padX, cursorX + hw));
      const startX = Math.max(0, Math.min(mapW - 1, Math.floor(x - hw)));
      const endX = Math.max(startX + 1, Math.min(mapW, Math.ceil(x + hw)));
      let supportY = floorY;
      for (let sx = startX; sx < endX; sx++) {
        if (skyline[sx] < supportY) supportY = skyline[sx];
      }

      const baseBottomY = supportY - hh;
      const y = dropFromAbove
        ? Math.max(hh + 12, baseBottomY - (90 + ((i * 41) % 140)))
        : baseBottomY;

      // Update skyline across placed span so subsequent pieces rest solidly right on top
      const topY = Math.max(hh + 8, baseBottomY - hh - gap);
      for (let sx = startX; sx < endX; sx++) {
        skyline[sx] = topY;
      }

      const body: Body = {
        x,
        y,
        vx: dropFromAbove ? (((i * 29) % 100) / 100 - 0.5) * 80 : 0,
        vy: 0,
        angle: dropFromAbove ? (((i * 43) % 100) / 100 - 0.5) * 0.22 : 0,
        va: 0,
        rawHw: rawW * 0.5,
        rawHh: rawH * 0.5,
        scale,
        hw,
        hh,
        br: Math.hypot(hw, hh) + GAP_PAD,
        mass,
        invMass: 1 / mass,
        invInertia: 1 / inertia,
        circle,
        c: 1,
        s: 0,
        minX: 0,
        maxX: 0,
        minY: 0,
        maxY: 0,
        sleeping: !dropFromAbove,
        sleepFrames: dropFromAbove ? 0 : 60,
      };
      if (!dropFromAbove) {
        containInBounds(body, safeW, height, 0, 0.72, true);
      }
      updateCache(body);
      bodies.push(body);

      cursorX += w + gap;
    }

    bodiesRef.current = bodies;
  };

  useEffect(() => {
    if (resetSignal === 0) return;
    engagedRef.current = true;
    sleepRef.current = 0;
    lastInteractionRef.current = performance.now();
    measureAndSeed(sizeRef.current.width, sizeRef.current.height, true);
  }, [resetSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measureContainer = () => {
      const rect = container.getBoundingClientRect();
      sizeRef.current = {
        width: Math.max(320, rect.width),
        height: Math.max(600, rect.height),
      };
    };

    const paint = () => {
      const bodies = bodiesRef.current;
      for (let i = 0; i < bodies.length; i++) {
        const el = elRefs.current[i];
        const b = bodies[i];
        if (!el || !b) continue;
        el.style.transform = `translate3d(${b.x - b.rawHw}px, ${b.y - b.rawHh}px, 0) rotate(${b.angle}rad) scale(${b.scale})`;
      }
    };

    const seedCalm = () => {
      measureContainer();
      measureAndSeed(sizeRef.current.width, sizeRef.current.height, false);
      sleepRef.current = 60;
      paint();
    };

    const initRaf = requestAnimationFrame(() => {
      seedCalm();
      setReady(true);
    });

    // Re-seat calmly once web fonts finish loading if the user hasn't interacted yet
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && !engagedRef.current && !dragRef.current) {
          seedCalm();
        }
      });
    }

    const ro = new ResizeObserver(() => {
      const prevW = sizeRef.current.width;
      const prevH = sizeRef.current.height;
      measureContainer();
      const { width, height } = sizeRef.current;
      if (!engagedRef.current && (Math.abs(width - prevW) > 12 || Math.abs(height - prevH) > 12)) {
        seedCalm();
        return;
      }
      for (const b of bodiesRef.current) {
        containInBounds(b, width, height, 0.22, 0.72, true);
        updateCache(b);
      }
      paint();
    });
    ro.observe(container);

    const onScroll = () => {
      lastScrollRef.current = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cur = cursorRef.current;
      if (cur.active) {
        cur.prevX = cur.x;
        cur.prevY = cur.y;
      } else {
        cur.prevX = x;
        cur.prevY = y;
      }
      cur.x = x;
      cur.y = y;
      cur.active = true;

      // Ignore synthetic pointermove events triggered while the user is simply scrolling the page
      if (performance.now() - lastScrollRef.current < 160) return;

      if (!dragRef.current && !reducedMotion) {
        const dvx = x - cur.prevX;
        const dvy = y - cur.prevY;
        const speed = Math.hypot(dvx, dvy);
        if (speed > 2.2) {
          let woke = false;
          for (const b of bodiesRef.current) {
            const dx = b.x - x;
            const dy = b.y - y;
            const dist = Math.hypot(dx, dy);
            const reach = b.br + 36;
            if (dist > 0.01 && dist < reach) {
              const factor = (1 - dist / reach) * Math.min(180, speed * 11) * Math.min(1.2, b.invMass);
              b.vx += (dx / dist) * factor + dvx * 2.0;
              b.vy += (dy / dist) * factor + dvy * 1.4;
              b.va += ((dx * dvy - dy * dvx) / 16000) * 1.0;
              b.sleeping = false;
              b.sleepFrames = 0;
              woke = true;
            }
          }
          if (woke) {
            engagedRef.current = true;
            sleepRef.current = 0;
            lastInteractionRef.current = performance.now();
          }
        }
      }
    };

    const onPointerLeave = () => {
      cursorRef.current.active = false;
    };

    const onClick = (e: MouseEvent) => {
      if (reducedMotion || dragRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, [role='tab']")) return;
      const rect = container.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      let woke = false;
      for (const b of bodiesRef.current) {
        const dx = b.x - cx;
        const dy = b.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 210) {
          const strength = (1 - dist / 210) * 400;
          b.vy -= strength + 120;
          b.vx += (dx / (dist || 1)) * strength * 0.45;
          b.va += (Math.random() - 0.5) * 2.8;
          b.sleeping = false;
          b.sleepFrames = 0;
          woke = true;
        }
      }
      if (woke) {
        engagedRef.current = true;
        sleepRef.current = 0;
        lastInteractionRef.current = performance.now();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("click", onClick);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    let raf = 0;
    let last = performance.now();
    const gravity = 1850;
    const restitution = 0.16;
    const floorFriction = 0.62;
    const pairFriction = 0.64;
    const airDamping = 0.975;
    const substeps = 2;
    const velIters = 3;
    const posIters = 4;
    const SETTLE_START_SEC = 0.7;
    const SETTLE_HARD_SEC = 1.35;

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!visible || reducedMotion) {
        last = now;
        return;
      }

      const fullDt = Math.min(0.032, (now - last) / 1000);
      last = now;

      const bodies = bodiesRef.current;
      if (!bodies.length) return;
      const drag = dragRef.current;

      // Auto-sleep settled piles so scroll & compositor stay at 0% idle CPU
      let idleSec = 0;
      if (!drag) {
        let anyAwake = false;
        for (let i = 0; i < bodies.length; i++) {
          if (!bodies[i].sleeping) {
            anyAwake = true;
            break;
          }
        }
        if (!anyAwake) return;

        idleSec = (now - lastInteractionRef.current) / 1000;
        // Guaranteed full stabilization within ~1.35s after the user stops moving components
        if (idleSec >= SETTLE_HARD_SEC) {
          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            if (!b.sleeping) {
              b.vx = 0;
              b.vy = 0;
              b.va = 0;
              b.sleeping = true;
              b.sleepFrames = 60;
              containInBounds(b, sizeRef.current.width, sizeRef.current.height, 0, floorFriction, true);
              updateCache(b);
            }
          }
          paint();
          return;
        }
      } else {
        sleepRef.current = 0;
        lastInteractionRef.current = now;
      }

      // Smooth progressive settle brake between 0.7s and 1.35s idle
      const brake =
        !drag && idleSec > SETTLE_START_SEC
          ? Math.min(1, (idleSec - SETTLE_START_SEC) / (SETTLE_HARD_SEC - SETTLE_START_SEC))
          : 0;
      const stepDamping = airDamping * (1 - brake * 0.16);
      const angDamping = 0.86 * (1 - brake * 0.25);

      const dt = fullDt / substeps;
      const { width, height } = sizeRef.current;

      for (let sub = 0; sub < substeps; sub++) {
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if ((drag && drag.idx === i) || b.sleeping) {
            updateCache(b);
            continue;
          }
          b.vy += gravity * dt;
          b.vx *= stepDamping;
          // Damp upward bounce strongly while letting downward gravity finish landing cleanly
          b.vy *= b.vy < 0 ? Math.min(0.97, stepDamping) : 0.985;
          b.va *= angDamping;

          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle += b.va * dt;

          if (b.angle > Math.PI) b.angle -= Math.PI * 2;
          else if (b.angle < -Math.PI) b.angle += Math.PI * 2;
          updateCache(b);
        }

        for (let iter = 0; iter < velIters; iter++) {
          for (let i = 0; i < bodies.length; i++) {
            const a = bodies[i];
            for (let j = i + 1; j < bodies.length; j++) {
              const b = bodies[j];
              if (a.sleeping && b.sleeping) continue;
              const hit = collide(a, b);
              if (!hit) continue;

              const aPinned = drag?.idx === i || a.sleeping;
              const bPinned = drag?.idx === j || b.sleeping;
              const invMA = aPinned ? 0 : a.invMass;
              const invMB = bPinned ? 0 : b.invMass;
              const invIA = aPinned ? 0 : a.invInertia;
              const invIB = bPinned ? 0 : b.invInertia;
              const invMSum = invMA + invMB;
              if (invMSum === 0) continue;

              const rAx = hit.cpx - a.x;
              const rAy = hit.cpy - a.y;
              const rBx = hit.cpx - b.x;
              const rBy = hit.cpy - b.y;

              const vAx = a.vx - a.va * rAy;
              const vAy = a.vy + a.va * rAx;
              const vBx = b.vx - b.va * rBy;
              const vBy = b.vy + b.va * rBx;

              const rvx = vBx - vAx;
              const rvy = vBy - vAy;
              const velAlongNormal = rvx * hit.nx + rvy * hit.ny;
              if (velAlongNormal > 0) continue;

              // Wake a sleeping neighbor only on a genuine moving impact
              if (Math.abs(velAlongNormal) > 45) {
                if (a.sleeping && drag?.idx !== i) {
                  a.sleeping = false;
                  a.sleepFrames = 0;
                }
                if (b.sleeping && drag?.idx !== j) {
                  b.sleeping = false;
                  b.sleepFrames = 0;
                }
              }

              const rACrossN = rAx * hit.ny - rAy * hit.nx;
              const rBCrossN = rBx * hit.ny - rBy * hit.nx;
              const denom = invMSum + rACrossN * rACrossN * invIA + rBCrossN * rBCrossN * invIB;

              const e = Math.abs(velAlongNormal) < 70 ? 0 : restitution;
              const jImp = (-(1 + e) * velAlongNormal) / denom;
              const ix = jImp * hit.nx;
              const iy = jImp * hit.ny;

              if (!aPinned) {
                a.vx -= ix * invMA;
                a.vy -= iy * invMA;
                a.va -= rACrossN * jImp * invIA * 0.5;
              }
              if (!bPinned) {
                b.vx += ix * invMB;
                b.vy += iy * invMB;
                b.va += rBCrossN * jImp * invIB * 0.5;
              }

              let tx = rvx - velAlongNormal * hit.nx;
              let ty = rvy - velAlongNormal * hit.ny;
              const tLen = Math.hypot(tx, ty);
              if (tLen > 0.001) {
                tx /= tLen;
                ty /= tLen;
                const rACrossT = rAx * ty - rAy * tx;
                const rBCrossT = rBx * ty - rBy * tx;
                const tDenom = invMSum + rACrossT * rACrossT * invIA + rBCrossT * rBCrossT * invIB;
                let jt = -(rvx * tx + rvy * ty) / tDenom;
                const maxF = jImp * pairFriction;
                if (jt > maxF) jt = maxF;
                else if (jt < -maxF) jt = -maxF;

                const fx = jt * tx;
                const fy = jt * ty;
                if (!aPinned) {
                  a.vx -= fx * invMA;
                  a.vy -= fy * invMA;
                  a.va -= rACrossT * jt * invIA * 0.4;
                }
                if (!bPinned) {
                  b.vx += fx * invMB;
                  b.vy += fy * invMB;
                  b.va += rBCrossT * jt * invIB * 0.4;
                }
              }
            }
          }

          for (let i = 0; i < bodies.length; i++) {
            containInBounds(bodies[i], width, height, restitution, floorFriction, false);
          }
        }

        // Slop-damped positional projection eliminates resting stack jitter
        for (let iter = 0; iter < posIters; iter++) {
          for (let i = 0; i < bodies.length; i++) {
            const a = bodies[i];
            for (let j = i + 1; j < bodies.length; j++) {
              const b = bodies[j];
              if (a.sleeping && b.sleeping) continue;
              const hit = collide(a, b);
              if (!hit || hit.pen <= 0.5) continue;

              const aPinned = drag?.idx === i || a.sleeping;
              const bPinned = drag?.idx === j || b.sleeping;
              const invMA = aPinned ? 0 : a.invMass;
              const invMB = bPinned ? 0 : b.invMass;
              const sum = invMA + invMB;
              if (sum === 0) continue;

              const corr = Math.max(0, hit.pen - 0.5) * 0.45;
              if (!aPinned) {
                a.x -= hit.nx * corr * (invMA / sum);
                a.y -= hit.ny * corr * (invMA / sum);
                updateCache(a);
              }
              if (!bPinned) {
                b.x += hit.nx * corr * (invMB / sum);
                b.y += hit.ny * corr * (invMB / sum);
                updateCache(b);
              }
            }
          }

          for (let i = 0; i < bodies.length; i++) {
            if (bodies[i].sleeping) continue;
            containInBounds(bodies[i], width, height, 0, floorFriction, true);
            updateCache(bodies[i]);
          }
        }
      }

      // Per-body sleep snap once motion decays below resting threshold
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if ((drag && drag.idx === i) || b.sleeping) continue;
        const linSpeed = Math.hypot(b.vx, b.vy);
        if (linSpeed < 24 && Math.abs(b.va) < 0.3) {
          b.sleepFrames++;
          if (b.sleepFrames > 10) {
            b.vx = 0;
            b.vy = 0;
            b.va = 0;
            b.sleeping = true;
          }
        } else {
          b.sleepFrames = 0;
        }
      }

      paint();
    };

    raf = requestAnimationFrame(step);

    return () => {
      cancelled = true;
      cancelAnimationFrame(initRaf);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("click", onClick);
    };
  }, [containerRef]);

  const onItemPointerDown = (idx: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const container = containerRef.current;
    const b = bodiesRef.current[idx];
    if (!container || !b) return;
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      idx,
      pointerId: e.pointerId,
      offsetX: b.x - px,
      offsetY: b.y - py,
      lastX: px,
      lastY: py,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
    };
    b.vx = 0;
    b.vy = 0;
    b.va = 0;
    b.sleeping = false;
    b.sleepFrames = 0;
    engagedRef.current = true;
    sleepRef.current = 0;
    lastInteractionRef.current = performance.now();
    setDraggingIdx(idx);
  };

  const onItemPointerMove = (idx: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const container = containerRef.current;
    const b = bodiesRef.current[idx];
    if (!drag || drag.idx !== idx || drag.pointerId !== e.pointerId || !container || !b) return;
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const now = performance.now();
    const dt = Math.max(0.008, (now - drag.lastT) / 1000);
    drag.vx = (px - drag.lastX) / dt;
    drag.vy = (py - drag.lastY) / dt;
    drag.lastX = px;
    drag.lastY = py;
    drag.lastT = now;
    b.x = Math.min(sizeRef.current.width - b.hw - 6, Math.max(b.hw + 6, px + drag.offsetX));
    b.y = Math.min(sizeRef.current.height - b.hh - 6, Math.max(b.hh + 6, py + drag.offsetY));
    b.angle = Math.max(-0.4, Math.min(0.4, drag.vx * 0.00024));
    b.sleeping = false;
    b.sleepFrames = 0;
    updateCache(b);
    // Wake sleeping neighbors brushed directly by the dragged component
    const bodies = bodiesRef.current;
    for (let j = 0; j < bodies.length; j++) {
      if (j === idx || !bodies[j].sleeping) continue;
      const nb = bodies[j];
      if (Math.hypot(nb.x - b.x, nb.y - b.y) < b.br + nb.br + 4) {
        nb.sleeping = false;
        nb.sleepFrames = 0;
      }
    }
    sleepRef.current = 0;
    lastInteractionRef.current = now;
  };

  const endDrag = (idx: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const b = bodiesRef.current[idx];
    if (!drag || drag.idx !== idx || drag.pointerId !== e.pointerId) return;
    if (b) {
      b.vx = Math.max(-950, Math.min(950, drag.vx * 0.72));
      b.vy = Math.max(-950, Math.min(950, drag.vy * 0.72));
      b.va = Math.max(-3.6, Math.min(3.6, drag.vx * 0.002));
    }
    lastInteractionRef.current = performance.now();
    dragRef.current = null;
    setDraggingIdx(null);
  };

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-300",
        ready ? "opacity-100" : "opacity-0"
      )}
    >
      {TOY_DEFS.map((toy, idx) => (
        <div
          key={toy.id}
          ref={(node) => {
            elRefs.current[idx] = node;
          }}
          onPointerDown={onItemPointerDown(idx)}
          onPointerMove={onItemPointerMove(idx)}
          onPointerUp={endDrag(idx)}
          onPointerCancel={endDrag(idx)}
          className={cn(
            "pointer-events-auto absolute left-0 top-0 select-none will-change-transform",
            draggingIdx === idx ? "touch-none cursor-grabbing z-30" : "touch-pan-y cursor-grab"
          )}
        >
          {renderToyVisual(toy)}
        </div>
      ))}
    </div>
  );
}
