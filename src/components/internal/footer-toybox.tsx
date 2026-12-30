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

// Full random pool (~68 variants) used when components wrap left/right and morph
const TOY_POOL: ToyDef[] = [...RAW_TOYS].map((toy) => {
  const h =
    Math.imul(
      toy.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 13),
      1597334677
    ) >>> 0;
  const bucket = h % 10;
  const autoScale =
    bucket <= 2
      ? 1.04 + (h % 6) * 0.01
      : bucket <= 6
      ? 1.12 + (h % 8) * 0.01
      : 1.2 + (h % 8) * 0.01;
  return { ...toy, scale: toy.scale ?? Number(autoScale.toFixed(2)) };
});

// Diverse starting hand of 12 roomy components (buttons, card, slider, switch, tabs, dock, etc.)
const INITIAL_IDS = [
  "btn-deploy",
  "btn-started",
  "dsp-card",
  "frm-slider",
  "frm-sw-on",
  "nav-tabs",
  "nav-dock",
  "frm-otp",
  "dsp-cal",
  "dsp-toast",
  "pill-live",
  "frm-select",
];

const INITIAL_TOYS: ToyDef[] = INITIAL_IDS
  .map((id) => TOY_POOL.find((t) => t.id === id))
  .filter((t): t is ToyDef => Boolean(t));

function pickRandomReplacement(currentId: string, activeIds: Set<string>): ToyDef {
  const unused = TOY_POOL.filter((t) => t.id !== currentId && !activeIds.has(t.id));
  const pool = unused.length > 0 ? unused : TOY_POOL.filter((t) => t.id !== currentId);
  return pool[Math.floor(Math.random() * pool.length)];
}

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

export type ToyboxGravityMode = "earth" | "moon" | "heavy";

export interface ToyboxStats {
  throws: number;
  hits: number;
  swaps: number;
  stackHeight: number;
  bestHeight: number;
}

const GRAVITY_VALUES: Record<ToyboxGravityMode, number> = {
  earth: 2100,
  moon: 680,
  heavy: 3300,
};

/**
 * Wakes any body resting directly above or beside a moved/removed body so
 * pulling a rock out from under a pile causes a realistic cascade drop.
 */
function wakeNeighbors(bodies: Body[], sourceIdx: number) {
  const src = bodies[sourceIdx];
  if (!src) return;
  for (let i = 0; i < bodies.length; i++) {
    if (i === sourceIdx) continue;
    const b = bodies[i];
    if (!b.sleeping) continue;
    const dx = Math.abs(b.x - src.x);
    const maxHoriz = src.hw + b.hw + 28;
    const isAbove = b.y < src.y + src.hh + 12;
    const isClose = dx < maxHoriz && Math.abs(b.y - src.y) < src.hh + b.hh + 28;
    if (isClose || (isAbove && dx < maxHoriz * 1.15)) {
      b.sleeping = false;
      b.sleepFrames = 0;
    }
  }
}

/**
 * Computes the height (px from floor) of the tallest rock in the stage.
 */
function computeStackHeight(bodies: Body[], stageHeight: number): number {
  const floorY = stageHeight - 6;
  let minTop = floorY;
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    const exY = b.circle ? b.hw : b.hw * Math.abs(b.s) + b.hh * Math.abs(b.c);
    const top = b.y - exY;
    if (top < minTop) minTop = top;
  }
  return Math.max(0, Math.round(floorY - minTop));
}

/**
 * Iteratively separates any overlapping bodies (ignoring sleep state) so
 * no two toybox components ever rest on top of one another.
 */
function resolveOverlaps(
  bodies: Body[],
  width: number,
  height: number,
  iterations = 18,
  pinnedIdx: number | null = null
) {
  for (let iter = 0; iter < iterations; iter++) {
    let anyHit = false;
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        const hit = collide(a, b);
        if (!hit || hit.pen <= 0.1) continue;
        anyHit = true;

        const aPinned = i === pinnedIdx;
        const bPinned = j === pinnedIdx;
        if (aPinned && bPinned) continue;

        const push = hit.pen * 0.85;
        if (aPinned) {
          b.x += hit.nx * push;
          b.y += hit.ny * push;
          updateCache(b);
        } else if (bPinned) {
          a.x -= hit.nx * push;
          a.y -= hit.ny * push;
          updateCache(a);
        } else {
          const sum = a.invMass + b.invMass || 1;
          const wa = a.invMass / sum;
          const wb = b.invMass / sum;
          a.x -= hit.nx * push * wa;
          a.y -= hit.ny * push * wa;
          b.x += hit.nx * push * wb;
          b.y += hit.ny * push * wb;
          updateCache(a);
          updateCache(b);
        }
      }
    }
    for (let i = 0; i < bodies.length; i++) {
      containInBounds(bodies[i], width, height, 0, 0.72, true);
      updateCache(bodies[i]);
    }
    if (!anyHit) break;
  }
}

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

function containInBounds(
  b: Body,
  width: number,
  height: number,
  restitution: number,
  friction: number,
  posOnly: boolean,
  allowSideExit = false
) {
  const c = Math.abs(Math.cos(b.angle));
  const s = Math.abs(Math.sin(b.angle));
  const extX = b.circle ? b.hw : b.hw * c + b.hh * s;
  const extY = b.circle ? b.hw : b.hw * s + b.hh * c;
  const wallPad = 6;

  // Allow fast-moving / thrown components to fly past left/right edges and wrap+morph
  const exitingLeft = allowSideExit && b.vx < -140;
  const exitingRight = allowSideExit && b.vx > 140;

  if (!exitingLeft && b.x < extX + wallPad) {
    b.x = extX + wallPad;
    if (!posOnly && b.vx < 0) {
      b.vx = -b.vx * restitution;
      b.vy *= friction;
      b.va *= 0.85;
    }
  } else if (!exitingRight && b.x > width - extX - wallPad) {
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
  blastSignal = 0,
  gravityMode = "earth",
  onStatsChange,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  resetSignal: number;
  blastSignal?: number;
  gravityMode?: ToyboxGravityMode;
  onStatsChange?: (stats: ToyboxStats) => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const elRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<Body[]>([]);
  const sizeRef = useRef({ width: 1200, height: 360 });
  const gravityRef = useRef<number>(GRAVITY_VALUES[gravityMode]);
  const pendingWakeRef = useRef(false);
  const statsRef = useRef<ToyboxStats>({ throws: 0, hits: 0, swaps: 0, stackHeight: 0, bestHeight: 0 });
  const throwActiveRef = useRef(false);
  const onStatsRef = useRef(onStatsChange);
  const lastHitTimeRef = useRef(0);
  const lastStatsPushRef = useRef(0);
  const lastMorphTimeRef = useRef<number[]>([]);
  const pendingRemeasureRef = useRef<Map<number, "left" | "right">>(new Map());
  const dragRef = useRef<{
    idx: number;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    samples: { x: number; y: number; t: number }[];
  } | null>(null);
  const [activeToys, setActiveToys] = useState<ToyDef[]>(INITIAL_TOYS);
  const activeToysRef = useRef<ToyDef[]>(INITIAL_TOYS);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [morphedIdx, setMorphedIdx] = useState<number | null>(null);
  const [portalFlash, setPortalFlash] = useState<"left" | "right" | null>(null);
  const [ready, setReady] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [flashHit, setFlashHit] = useState(false);

  useEffect(() => {
    activeToysRef.current = activeToys;
  }, [activeToys]);

  const morphSlot = (idx: number, enterSide: "left" | "right") => {
    const now = performance.now();
    if (now - (lastMorphTimeRef.current[idx] || 0) < 280) return;
    lastMorphTimeRef.current[idx] = now;

    const current = activeToysRef.current;
    const oldToy = current[idx];
    if (!oldToy) return;
    const activeIds = new Set(current.map((t) => t.id));
    const nextToy = pickRandomReplacement(oldToy.id, activeIds);

    pendingRemeasureRef.current.set(idx, enterSide);
    statsRef.current.swaps += 1;
    onStatsRef.current?.({ ...statsRef.current });

    setPortalFlash(enterSide);
    window.setTimeout(() => setPortalFlash((cur) => (cur === enterSide ? null : cur)), 320);

    setMorphedIdx(idx);
    window.setTimeout(() => setMorphedIdx((cur) => (cur === idx ? null : cur)), 520);

    setActiveToys((prev) => {
      const next = [...prev];
      next[idx] = nextToy;
      activeToysRef.current = next;
      return next;
    });
  };

  // Re-measure hitbox cleanly after a wrapped component morphs into a new component shape/size
  useEffect(() => {
    if (!isDesktop || pendingRemeasureRef.current.size === 0) return;
    const entries = Array.from(pendingRemeasureRef.current.entries());
    pendingRemeasureRef.current.clear();

    const rafId = requestAnimationFrame(() => {
      const { width, height } = sizeRef.current;
      for (const [idx, enterSide] of entries) {
        const el = elRefs.current[idx];
        const b = bodiesRef.current[idx];
        const toy = activeToysRef.current[idx];
        if (!el || !b || !toy) continue;

        const rawW = el.offsetWidth > 0 ? el.offsetWidth : 64;
        const rawH = el.offsetHeight > 0 ? el.offsetHeight : 32;
        const scale = toy.scale ?? 1.1;
        const w = rawW * scale;
        const h = rawH * scale;
        const area = Math.max(300, w * h);
        const mass = area / 1100;
        const inertia = (mass * (w * w + h * h)) / 12;

        b.rawHw = rawW * 0.5;
        b.rawHh = rawH * 0.5;
        b.scale = scale;
        b.hw = w * 0.5;
        b.hh = h * 0.5;
        b.br = Math.hypot(b.hw, b.hh) + GAP_PAD;
        b.mass = mass;
        b.invMass = 1 / mass;
        b.invInertia = 1 / inertia;
        b.circle = Boolean(toy.circle);

        // Place entering smoothly from the opposite portal edge with lively inward momentum
        const padY = b.hh + 14;
        b.y = Math.min(height - padY, Math.max(padY, b.y));
        if (enterSide === "left") {
          b.x = b.hw + 8;
          b.vx = Math.max(320, Math.abs(b.vx) * 0.9);
        } else {
          b.x = width - b.hw - 8;
          b.vx = -Math.max(320, Math.abs(b.vx) * 0.9);
        }
        b.vy = Math.min(b.vy, -140);
        b.sleeping = false;
        b.sleepFrames = 0;
        updateCache(b);
        el.style.transform = `translate3d(${b.x - b.rawHw}px, ${b.y - b.rawHh}px, 0) rotate(${b.angle}rad) scale(${b.scale})`;
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [activeToys, isDesktop]);

  useEffect(() => {
    onStatsRef.current = onStatsChange;
  }, [onStatsChange]);

  useEffect(() => {
    gravityRef.current = GRAVITY_VALUES[gravityMode];
    // Changing gravity flags the physics loop to wake the pile cleanly
    pendingWakeRef.current = true;
  }, [gravityMode]);

  // Load saved best stack height once on desktop mount
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("fui-toybox-best") || 0);
      if (saved > 0 && Number.isFinite(saved)) {
        statsRef.current.bestHeight = saved;
        onStatsRef.current?.({ ...statsRef.current });
      }
    } catch {}
  }, []);

  const spawnRipple = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 520);
  };

  const triggerBlastAt = (cx: number, cy: number, radius = 280, power = 760) => {
    const bodies = bodiesRef.current;
    if (!bodies.length) return;
    spawnRipple(cx, cy);
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const dx = b.x - cx;
      const dy = b.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        const falloff = 1 - dist / radius;
        const mag = falloff * power;
        const invDist = dist > 0.01 ? 1 / dist : 0;
        b.vx += dx * invDist * mag * 0.72 + (Math.random() - 0.5) * 90;
        b.vy -= Math.abs(dy * invDist * mag * 0.55) + mag * 0.85 + 120;
        b.va += (dx >= 0 ? 1 : -1) * falloff * (2.2 + Math.random() * 2.5);
        b.sleeping = false;
        b.sleepFrames = 0;
      }
    }
    throwActiveRef.current = true;
  };

  // Only mount the interactive physics toybox on desktop viewports (>= 1024px)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsDesktop(mq.matches);
      if (!mq.matches) {
        setReady(false);
        dragRef.current = null;
        setDraggingIdx(null);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const measureAndSeed = (width: number, height: number, dropFromAbove: boolean) => {
    const safeW = Math.max(960, width);
    const padX = 16;
    const padTop = 10;
    const padBottom = 10;
    const gap = 8;
    const floorY = height - padBottom;

    const rawDims = activeToysRef.current.map((toy, i) => {
      const el = elRefs.current[i];
      const rawW = el && el.offsetWidth > 0 ? el.offsetWidth : 60;
      const rawH = el && el.offsetHeight > 0 ? el.offsetHeight : 28;
      return { rawW, rawH, baseScale: toy.scale ?? 1, circle: Boolean(toy.circle) };
    });

    const packSkyline = (fitFactor: number) => {
      const mapW = Math.ceil(safeW);
      const skyline = new Float32Array(mapW);
      skyline.fill(floorY);
      let cursorX = padX;
      let maxOverflow = 0;
      const placed: {
        rawW: number;
        rawH: number;
        scale: number;
        w: number;
        h: number;
        x: number;
        baseBottomY: number;
        circle: boolean;
      }[] = [];

      for (let i = 0; i < rawDims.length; i++) {
        const { rawW, rawH, baseScale, circle } = rawDims[i];
        const scale = baseScale * fitFactor;
        const w = rawW * scale;
        const h = rawH * scale;
        const hw = w * 0.5;
        const hh = h * 0.5;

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
        const topEdge = baseBottomY - hh;
        if (topEdge < padTop) {
          maxOverflow = Math.max(maxOverflow, padTop - topEdge);
        }

        const topY = baseBottomY - hh - gap;
        for (let sx = startX; sx < endX; sx++) {
          skyline[sx] = topY;
        }

        placed.push({ rawW, rawH, scale, w, h, x, baseBottomY, circle });
        cursorX += w + gap;
      }

      return { placed, maxOverflow };
    };

    // Shrink uniformly if needed so every single piece fits comfortably inside the stage with zero ceiling pile-up
    let fitFactor = 1;
    let pack = packSkyline(fitFactor);
    for (let attempt = 0; attempt < 8 && pack.maxOverflow > 0; attempt++) {
      fitFactor *= 0.9;
      pack = packSkyline(fitFactor);
    }

    const bodies: Body[] = pack.placed.map((p, i) => {
      const hw = p.w * 0.5;
      const hh = p.h * 0.5;
      const area = Math.max(300, p.w * p.h);
      const mass = area / 1100;
      const inertia = (mass * (p.w * p.w + p.h * p.h)) / 12;
      const y = dropFromAbove
        ? Math.max(hh + padTop, p.baseBottomY - (40 + ((i * 23) % 70)))
        : p.baseBottomY;

      const body: Body = {
        x: p.x,
        y,
        vx: dropFromAbove ? (((i * 29) % 100) / 100 - 0.5) * 70 : 0,
        vy: 0,
        angle: dropFromAbove ? (((i * 43) % 100) / 100 - 0.5) * 0.16 : 0,
        va: 0,
        rawHw: p.rawW * 0.5,
        rawHh: p.rawH * 0.5,
        scale: p.scale,
        hw,
        hh,
        br: Math.hypot(hw, hh) + GAP_PAD,
        mass,
        invMass: 1 / mass,
        invInertia: 1 / inertia,
        circle: p.circle,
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
      return body;
    });

    if (!dropFromAbove) {
      resolveOverlaps(bodies, safeW, height, 24);
    }

    bodiesRef.current = bodies;
  };

  useEffect(() => {
    if (!isDesktop || resetSignal === 0) return;
    statsRef.current = {
      ...statsRef.current,
      hits: 0,
    };
    throwActiveRef.current = false;
    measureAndSeed(sizeRef.current.width, sizeRef.current.height, true);
    onStatsRef.current?.({ ...statsRef.current });
  }, [resetSignal, isDesktop]);

  useEffect(() => {
    if (!isDesktop || blastSignal === 0) return;
    triggerBlastAt(sizeRef.current.width * 0.5, sizeRef.current.height - 24, 560, 820);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blastSignal, isDesktop]);

  useEffect(() => {
    if (!isDesktop) return;
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let engaged = false;

    const measureContainer = () => {
      const rect = container.getBoundingClientRect();
      sizeRef.current = {
        width: Math.max(960, rect.width),
        height: Math.max(260, rect.height),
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
      const h = computeStackHeight(bodiesRef.current, sizeRef.current.height);
      statsRef.current.stackHeight = h;
      if (statsRef.current.bestHeight === 0 && h > 0) {
        statsRef.current.bestHeight = h;
      }
      onStatsRef.current?.({ ...statsRef.current });
      paint();
    };

    const initRaf = requestAnimationFrame(() => {
      seedCalm();
      setReady(true);
    });

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && !engaged && !dragRef.current) {
          seedCalm();
        }
      });
    }

    const ro = new ResizeObserver(() => {
      const prevW = sizeRef.current.width;
      const prevH = sizeRef.current.height;
      measureContainer();
      const { width, height } = sizeRef.current;
      if (!engaged && (Math.abs(width - prevW) > 12 || Math.abs(height - prevH) > 12)) {
        seedCalm();
        return;
      }
      for (const b of bodiesRef.current) {
        containInBounds(b, width, height, 0.18, 0.72, true);
        updateCache(b);
      }
      paint();
    });
    ro.observe(container);

    const onClick = (e: MouseEvent) => {
      if (reducedMotion || dragRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, [role='tab']")) return;
      const rect = container.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      engaged = true;
      triggerBlastAt(cx, cy, 290, 740);
    };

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
    const restitution = 0.18;
    const floorFriction = 0.78;
    const pairFriction = 0.68;
    const airDamping = 0.996;
    const angDamping = 0.965;
    const substeps = 4;
    const velIters = 6;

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
      const gravity = gravityRef.current;

      if (pendingWakeRef.current) {
        pendingWakeRef.current = false;
        for (let i = 0; i < bodies.length; i++) {
          bodies[i].sleeping = false;
          bodies[i].sleepFrames = 0;
        }
      }

      if (!drag) {
        let anyAwake = false;
        for (let i = 0; i < bodies.length; i++) {
          if (!bodies[i].sleeping) {
            anyAwake = true;
            break;
          }
        }
        if (!anyAwake) return;
      } else {
        engaged = true;
      }

      const dt = fullDt / substeps;
      const { width, height } = sizeRef.current;
      let hitThisFrame = false;

      for (let sub = 0; sub < substeps; sub++) {
        // 1. Integrate velocities & positions like solid rocks under gravity
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if ((drag && drag.idx === i) || b.sleeping) {
            updateCache(b);
            continue;
          }
          b.vy += gravity * dt;
          b.vx *= airDamping;
          b.vy *= airDamping;
          b.va *= angDamping;

          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle += b.va * dt;

          if (b.angle > Math.PI) b.angle -= Math.PI * 2;
          else if (b.angle < -Math.PI) b.angle += Math.PI * 2;
          updateCache(b);
        }

        // 2. Sequential impulse solver with real rotational torque & friction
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

              // Wake resting rocks on realistic knock impacts so piles tumble & re-settle naturally
              const impactSpeed = Math.abs(velAlongNormal);
              if (impactSpeed > 22) {
                if (a.sleeping && drag?.idx !== i) {
                  a.sleeping = false;
                  a.sleepFrames = 0;
                  wakeNeighbors(bodies, i);
                }
                if (b.sleeping && drag?.idx !== j) {
                  b.sleeping = false;
                  b.sleepFrames = 0;
                  wakeNeighbors(bodies, j);
                }
                if (iter === 0 && throwActiveRef.current && impactSpeed > 180) {
                  hitThisFrame = true;
                }
              }

              const rACrossN = rAx * hit.ny - rAy * hit.nx;
              const rBCrossN = rBx * hit.ny - rBy * hit.nx;
              const denom = invMSum + rACrossN * rACrossN * invIA + rBCrossN * rBCrossN * invIB;

              const e = impactSpeed < 55 ? 0 : restitution;
              const jImp = (-(1 + e) * velAlongNormal) / denom;
              const ix = jImp * hit.nx;
              const iy = jImp * hit.ny;

              if (!aPinned) {
                a.vx -= ix * invMA;
                a.vy -= iy * invMA;
                a.va -= rACrossN * jImp * invIA * 0.85;
              }
              if (!bPinned) {
                b.vx += ix * invMB;
                b.vy += iy * invMB;
                b.va += rBCrossN * jImp * invIB * 0.85;
              }

              // Tangential rock friction (causes realistic tipping, sliding, and rolling)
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
                  a.va -= rACrossT * jt * invIA * 0.75;
                }
                if (!bPinned) {
                  b.vx += fx * invMB;
                  b.vy += fy * invMB;
                  b.va += rBCrossT * jt * invIB * 0.75;
                }
              }
            }
          }

          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            containInBounds(b, width, height, restitution, floorFriction, false, true);
            const extX = b.circle ? b.hw : b.hw * Math.abs(b.c) + b.hh * Math.abs(b.s);
            if (drag?.idx !== i) {
              if (b.x - extX > width + 6 && b.vx > 140) {
                b.x = -extX + 6;
                b.vx = Math.max(300, Math.abs(b.vx) * 0.92);
                b.vy = Math.min(b.vy, -120);
                updateCache(b);
                morphSlot(i, "left");
              } else if (b.x + extX < -6 && b.vx < -140) {
                b.x = width + extX - 6;
                b.vx = -Math.max(300, Math.abs(b.vx) * 0.92);
                b.vy = Math.min(b.vy, -120);
                updateCache(b);
                morphSlot(i, "right");
              }
            }
          }
        }

        // 3. Solid positional projection (prevents any rock from sinking into another)
        for (let iter = 0; iter < 5; iter++) {
          for (let i = 0; i < bodies.length; i++) {
            const a = bodies[i];
            for (let j = i + 1; j < bodies.length; j++) {
              const b = bodies[j];
              const hit = collide(a, b);
              if (!hit || hit.pen <= 0.15) continue;

              const aPinned = drag?.idx === i;
              const bPinned = drag?.idx === j;
              const invMA = aPinned ? 0 : a.invMass;
              const invMB = bPinned ? 0 : b.invMass;
              const sum = invMA + invMB;
              if (sum === 0) continue;

              const corr = Math.max(0, hit.pen - 0.15) * 0.65;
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
            containInBounds(bodies[i], width, height, 0, floorFriction, true, true);
            updateCache(bodies[i]);
          }
        }
      }

      // 4. Natural per-body sleep (ONLY when truly settled & motionless)
      let anyStillMoving = false;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if ((drag && drag.idx === i) || b.sleeping) continue;
        const linSpeed = Math.hypot(b.vx, b.vy);
        if (linSpeed < 16 && Math.abs(b.va) < 0.22) {
          b.sleepFrames++;
          if (b.sleepFrames > 20) {
            b.vx = 0;
            b.vy = 0;
            b.va = 0;
            b.sleeping = true;
          } else {
            anyStillMoving = true;
          }
        } else {
          b.sleepFrames = 0;
          anyStillMoving = true;
        }
      }

      if (!anyStillMoving && !drag) {
        throwActiveRef.current = false;
      }

      // 5. Update live game HUD stats (throttled ~12fps so React stays super light)
      if (hitThisFrame && now - lastHitTimeRef.current > 90) {
        lastHitTimeRef.current = now;
        statsRef.current.hits += 1;
        setFlashHit(true);
        window.setTimeout(() => setFlashHit(false), 120);
      }

      if (now - lastStatsPushRef.current > 85 || (!anyStillMoving && !drag)) {
        lastStatsPushRef.current = now;
        const stackHeight = computeStackHeight(bodies, height);
        statsRef.current.stackHeight = stackHeight;
        if (stackHeight > statsRef.current.bestHeight) {
          statsRef.current.bestHeight = stackHeight;
          try {
            localStorage.setItem("fui-toybox-best", String(stackHeight));
          } catch {}
        }
        onStatsRef.current?.({ ...statsRef.current });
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
      container.removeEventListener("click", onClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, isDesktop]);

  const onItemPointerDown = (idx: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const container = containerRef.current;
    const b = bodiesRef.current[idx];
    if (!container || !b) return;
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const now = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      idx,
      pointerId: e.pointerId,
      offsetX: b.x - px,
      offsetY: b.y - py,
      samples: [{ x: px, y: py, t: now }],
    };
    b.vx = 0;
    b.vy = 0;
    b.va = 0;
    b.sleeping = false;
    b.sleepFrames = 0;
    // Wake everything resting above this rock so pulling it out drops the pile naturally!
    wakeNeighbors(bodiesRef.current, idx);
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

    // Rolling 100ms velocity buffer for crisp, natural rock throws
    drag.samples.push({ x: px, y: py, t: now });
    while (drag.samples.length > 6 || (drag.samples.length > 2 && now - drag.samples[0].t > 100)) {
      drag.samples.shift();
    }

    const first = drag.samples[0];
    const dt = Math.max(0.016, (now - first.t) / 1000);
    const liveVx = (px - first.x) / dt;

    b.x = Math.min(sizeRef.current.width - b.hw - 6, Math.max(b.hw + 6, px + drag.offsetX));
    b.y = Math.min(sizeRef.current.height - b.hh - 6, Math.max(b.hh + 6, py + drag.offsetY));
    b.angle = Math.max(-0.35, Math.min(0.35, liveVx * 0.0002));
    b.sleeping = false;
    b.sleepFrames = 0;
    updateCache(b);
    wakeNeighbors(bodiesRef.current, idx);
    resolveOverlaps(bodiesRef.current, sizeRef.current.width, sizeRef.current.height, 4, idx);
  };

  const endDrag = (idx: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const b = bodiesRef.current[idx];
    if (!drag || drag.idx !== idx || drag.pointerId !== e.pointerId) return;

    const now = performance.now();
    const first = drag.samples[0];
    const last = drag.samples[drag.samples.length - 1];
    const stale = now - last.t > 110;
    const dt = Math.max(0.016, (last.t - first.t) / 1000);
    const vx = stale ? 0 : (last.x - first.x) / dt;
    const vy = stale ? 0 : (last.y - first.y) / dt;

    if (b) {
      b.vx = Math.max(-1350, Math.min(1350, vx * 0.88));
      b.vy = Math.max(-1350, Math.min(1350, vy * 0.88));
      b.va = Math.max(-6, Math.min(6, vx * 0.0032));
      b.sleeping = false;
      b.sleepFrames = 0;
      wakeNeighbors(bodiesRef.current, idx);

      // Instant wrap & morph if released right at either side edge
      const { width } = sizeRef.current;
      const extX = b.circle ? b.hw : b.hw * Math.abs(b.c) + b.hh * Math.abs(b.s);
      if (b.x + extX >= width - 4 && b.vx > 180) {
        b.x = -extX + 6;
        b.vx = Math.max(320, Math.abs(b.vx) * 0.92);
        updateCache(b);
        morphSlot(idx, "left");
      } else if (b.x - extX <= 4 && b.vx < -180) {
        b.x = width + extX - 6;
        b.vx = -Math.max(320, Math.abs(b.vx) * 0.92);
        updateCache(b);
        morphSlot(idx, "right");
      }
    }

    if (Math.hypot(vx, vy) > 120) {
      statsRef.current.throws += 1;
      throwActiveRef.current = true;
      onStatsRef.current?.({ ...statsRef.current });
    }

    dragRef.current = null;
    setDraggingIdx(null);
  };

  if (!isDesktop) {
    return null;
  }

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-300",
        ready ? "opacity-100" : "opacity-0",
        flashHit && "ring-1 ring-inset ring-primary/30"
      )}
    >
      {/* Click / Blast shockwave rings */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="pointer-events-none absolute z-20 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/60 animate-ping"
          style={{ left: `${r.x}px`, top: `${r.y}px` }}
        />
      ))}

      {/* Left & Right Wrap-Portal Edge Guides */}
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-1.5 transition-colors duration-200",
          portalFlash === "left" ? "bg-primary/60" : "border-r border-dashed border-primary/25"
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-1.5 transition-colors duration-200",
          portalFlash === "right" ? "bg-primary/60" : "border-l border-dashed border-primary/25"
        )}
      />

      {activeToys.map((toy, idx) => (
        <div
          key={`${idx}-${toy.id}`}
          ref={(node) => {
            elRefs.current[idx] = node;
          }}
          onPointerDown={onItemPointerDown(idx)}
          onPointerMove={onItemPointerMove(idx)}
          onPointerUp={endDrag(idx)}
          onPointerCancel={endDrag(idx)}
          className={cn(
            "pointer-events-auto absolute left-0 top-0 select-none will-change-transform rounded-lg",
            draggingIdx === idx
              ? "touch-none cursor-grabbing z-30 ring-2 ring-primary"
              : morphedIdx === idx
              ? "touch-pan-y cursor-grab z-20 ring-2 ring-primary/70"
              : "touch-pan-y cursor-grab hover:z-20"
          )}
        >
          {renderToyVisual(toy)}
        </div>
      ))}
    </div>
  );
}
