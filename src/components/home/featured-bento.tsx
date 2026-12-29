import React from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { AnimatedTerminal } from "@/components/home/animated-terminal";

export function FeaturedBento({
  registryCount,
  colorThemesCount,
}: {
  registryCount: number;
  colorThemesCount: number;
}) {
  return (
    <section
      aria-label="Featured capabilities"
      className="py-16 md:py-20 border-b border-border/60"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2.5">
          <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Featured Architecture
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tighter text-foreground">
            Designed as one cohesive system.
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            Every component shares the same tokens, variant API, and dark/light rules—no mismatched kits or runtime wrapper bloat.
          </p>
        </div>

        {/* 6-column asymmetric bento grid (mirrors Magic UI rhythm; video-ready later) */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 lg:gap-6 md:auto-rows-[252px]">
          {/* Primary 4x2 Showcase: Live Interactive CLI Terminal */}
          <div className="md:col-span-4 md:row-span-2 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6 overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 font-mono-label text-[11px] uppercase tracking-wider text-primary">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>CLI Workflow</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                  Install source files in one command.
                </h3>
                <p className="text-sm text-muted-foreground max-w-lg leading-relaxed">
                  No locked npm UI bundle. The CLI configures Tailwind CSS 4 tokens and writes editable TSX directly into <code className="font-mono text-xs text-foreground">components/ui/</code>.
                </p>
              </div>
              <Link
                href="/docs#cli"
                aria-label="Read CLI reference"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex-1 min-h-[240px] rounded-xl border border-border bg-background p-2 overflow-hidden">
              <AnimatedTerminal />
            </div>
          </div>

          {/* Right stacked 2x1: AI Chat */}
          <Link
            href="/components/ai-chat"
            className="group md:col-span-2 md:row-span-1 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                Pro
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                  AI Chat Interface
                </h3>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Structured message layouts, prompt suggestions, and clean input controls for AI apps.
              </p>
            </div>
          </Link>

          {/* Right stacked 2x1: Command Palette */}
          <Link
            href="/components/command-palette"
            className="group md:col-span-2 md:row-span-1 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-foreground font-mono text-xs font-semibold">
                ⌘K
              </span>
              <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                Pro
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                  Command Palette
                </h3>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Keyboard-first search, grouped actions, and instant navigation built on accessible primitives.
              </p>
            </div>
          </Link>

          {/* Bottom 3x1: Unified Design System */}
          <Link
            href="/docs#design-system"
            className="group md:col-span-3 md:row-span-1 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-primary">
                <Layers className="h-4 w-4" />
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {colorThemesCount} colors × 6 themes
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                  One Uniform Prop API
                </h3>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Combine any components with predictable <code className="font-mono text-xs text-foreground">variant</code>, <code className="font-mono text-xs text-foreground">color</code>, <code className="font-mono text-xs text-foreground">theme</code>, <code className="font-mono text-xs text-foreground">shape</code>, and <code className="font-mono text-xs text-foreground">spacing</code> props.
              </p>
            </div>
          </Link>

          {/* Bottom 3x1: MIT Open Source Core */}
          <Link
            href="/docs#faq"
            className="group md:col-span-3 md:row-span-1 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-foreground">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {registryCount} free · Zero telemetry
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                  Free MIT Core, Zero Lock-In
                </h3>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Ship only what you add with 0 kB library runtime overhead. Optional flagship Pro modules are billed once with no auto-renewal.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
