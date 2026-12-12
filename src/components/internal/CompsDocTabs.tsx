"use client";

import React, { useState } from "react";
import Link from "next/link";
import { componentsList } from "@/data/component-library-data";
import { PACKAGE_VERSION, PREMIUM_SLUGS } from "@/lib/site-config";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  ArrowRightIcon,
  BookOpenIcon,
  BotIcon,
  CheckIcon,
  Code2Icon,
  CopyIcon,
  CreditCardIcon,
  DropletsIcon,
  LayersIcon,
  LayoutGridIcon,
  LinkIcon,
  MonitorIcon,
  PackageCheckIcon,
  PaletteIcon,
  RocketIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SunIcon,
  TerminalIcon,
  TypeIcon,
  ZapIcon,
} from "@/icons";

export type CompsDocTabId =
  | "getting-started"
  | "installation"
  | "philosophy"
  | "theming"
  | "typography"
  | "colors";

interface CompsDocTabsProps {
  activeTab: string;
  copiedId: string | null;
  copyText: (text: string, id: string) => void;
}

const PACKAGE_RUNNERS = {
  npm: "npx futureuikit",
  pnpm: "pnpm dlx futureuikit",
  bun: "bunx futureuikit",
} as const;

const TEN_COLORS = [
  { name: "default", label: "Default (B&W)", dot: "bg-foreground" },
  { name: "blue", label: "Blue", dot: "bg-blue-600" },
  { name: "emerald", label: "Emerald", dot: "bg-emerald-500" },
  { name: "rose", label: "Rose", dot: "bg-rose-500" },
  { name: "amber", label: "Amber", dot: "bg-amber-500" },
  { name: "violet", label: "Violet", dot: "bg-violet-600" },
  { name: "indigo", label: "Indigo", dot: "bg-indigo-600" },
  { name: "sky", label: "Sky", dot: "bg-sky-500" },
  { name: "slate", label: "Slate", dot: "bg-slate-600" },
  { name: "orange", label: "Orange", dot: "bg-orange-500" },
] as const;

const PALETTE_TOKENS = [
  {
    var: "--background",
    light: "240 20% 99% (#FCFCFE)",
    dark: "240 10% 2% (#050507)",
    cls: "bg-background",
    role: "Page canvas (Alabaster / Obsidian)",
  },
  {
    var: "--foreground",
    light: "240 10% 4% (#09090B)",
    dark: "0 0% 96% (#F5F5F5)",
    cls: "bg-foreground",
    role: "Primary ink & headings",
  },
  {
    var: "--card",
    light: "240 20% 99%",
    dark: "240 8% 4%",
    cls: "bg-card",
    role: "Elevated panel surface",
  },
  {
    var: "--primary",
    light: "239 84% 58% (#3B41EE)",
    dark: "239 90% 72% (#7479F7)",
    cls: "bg-primary",
    role: "Electric Indigo signature accent",
  },
  {
    var: "--secondary",
    light: "262 83% 58% (#7C3AED)",
    dark: "263 90% 76% (#AE85FA)",
    cls: "bg-secondary",
    role: "Luminous Violet secondary accent",
  },
  {
    var: "--muted",
    light: "240 5% 95%",
    dark: "240 6% 8%",
    cls: "bg-muted",
    role: "Subtle tracks & surface fills",
  },
  {
    var: "--muted-foreground",
    light: "240 4% 44%",
    dark: "240 5% 64%",
    cls: "bg-muted-foreground",
    role: "Secondary & label copy",
  },
  {
    var: "--border",
    light: "240 6% 89%",
    dark: "240 5% 16%",
    cls: "border-2 border-border bg-transparent",
    role: "1px architectural hairlines",
  },
  {
    var: "--ring",
    light: "239 84% 58%",
    dark: "239 90% 72%",
    cls: "ring-2 ring-ring bg-transparent",
    role: "Accessible keyboard focus ring",
  },
  {
    var: "--destructive",
    light: "0 84.2% 60.2%",
    dark: "0 62.8% 30.6%",
    cls: "bg-destructive",
    role: "Error & destructive states",
  },
] as const;

export function CompsDocTabs({
  activeTab,
  copiedId,
  copyText,
}: CompsDocTabsProps) {
  const [runner, setRunner] = useState<keyof typeof PACKAGE_RUNNERS>("npm");

  const totalCount = componentsList.length;
  const proCount = PREMIUM_SLUGS.size;
  const freeCount = totalCount - proCount;
  const execPrefix = PACKAGE_RUNNERS[runner];

  const inlineCode =
    "font-mono text-xs text-primary px-2 py-1 rounded-[4px] bg-muted/60 border border-border/60";

  return (
    <>
      {/* ───────────────────────── GETTING STARTED ───────────────────────── */}
      {activeTab === "getting-started" && (
        <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <header className="space-y-4 pb-8 border-b border-border/60">
            <Badge
              variant="outline"
              shape="rounded"
              spacing="2x"
              className="font-mono-label text-[11px] inline-flex items-center gap-2"
            >
              <SparklesIcon className="w-3 h-3 text-primary" />
              <span>Introduction · v{PACKAGE_VERSION}</span>
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
              Getting Started
            </h1>
            <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
              Future UI is a source-code-first React 19 &amp; Next.js component
              system built with Tailwind CSS 4, Framer Motion, Radix UI, and
              Three.js. Every component installs directly into your codebase—zero
              package lock-in, full ownership.
            </p>
          </header>

          {/* Unified Telemetry Bar */}
          <section className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-foreground">
                What is Future UI?
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
                Instead of installing a black-box npm UI kit, the Future UI CLI
                writes clean <code className={inlineCode}>.tsx</code> files into{" "}
                <code className={inlineCode}>src/components/ui/</code>. You get
                a unified 10-color × 6-theme API across every component, with
                full freedom to customize every line.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border rounded-[12px] border border-border bg-card/40 overflow-hidden">
              {[
                {
                  stat: `${freeCount}`,
                  label: "Free MIT Components",
                  desc: "Downloadable via public CLI",
                },
                {
                  stat: `${totalCount}+`,
                  label: "Total UI Blocks",
                  desc: `Including ${proCount} flagship Pro modules`,
                },
                {
                  stat: "304+",
                  label: "Animated Icons",
                  desc: "Built-in @/icons stroke library",
                },
                {
                  stat: "10 × 6",
                  label: "Colors & Themes",
                  desc: "Unified props on every component",
                },
              ].map((s) => (
                <div key={s.label} className="p-6 space-y-1">
                  <div className="font-display text-3xl font-semibold text-foreground tabular-nums">
                    {s.stat}
                  </div>
                  <div className="text-sm font-medium text-foreground">
                    {s.label}
                  </div>
                  <div className="text-xs text-muted-foreground">{s.desc}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Architectural Pillars */}
          <section className="space-y-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Why Developers Choose Future UI
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  icon: Code2Icon,
                  title: "100% Source Ownership",
                  desc: "Components land directly in your repo as editable TypeScript files—no opaque runtime wrappers or breaking version upgrades.",
                },
                {
                  icon: PaletteIcon,
                  title: "Obsidian & Alabaster + 10 Colors",
                  desc: "Monochrome default paired with 10 built-in color palettes, 6 themes, 4 shapes, and strict 4x spacing consistency.",
                },
                {
                  icon: ZapIcon,
                  title: "Lightweight Framer Motion",
                  desc: "GPU-composited transform and opacity physics with reduced-motion support so animations stay silky on every device.",
                },
                {
                  icon: TerminalIcon,
                  title: "One-Command CLI Distribution",
                  desc: "Run init once, then add individual primitives or full layouts on demand with automatic dependency resolution.",
                },
                {
                  icon: ShieldCheckIcon,
                  title: "Accessible Primitives & Zero Shadows",
                  desc: "Built on Radix UI accessibility foundations and depth through 1px hairline borders, rings, and frosted blur—never heavy shadows.",
                },
                {
                  icon: SunIcon,
                  title: "First-Class Light & Dark Parity",
                  desc: "Every token and component is tuned simultaneously for Alabaster Light and Obsidian Dark modes via CSS variables.",
                },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="p-6 rounded-[12px] border border-border bg-card/40 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-[8px] border border-border bg-background flex items-center justify-center text-foreground shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-semibold text-foreground">
                        {f.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Tech Stack */}
          <section className="space-y-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Modern Stack
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { name: "Next.js", version: "App Router", role: "Server & Client architecture" },
                { name: "React", version: "19", role: "Modern concurrent UI runtime" },
                { name: "Tailwind CSS", version: "v4", role: "@theme inline CSS variables" },
                { name: "Framer Motion", version: "12", role: "Spring & layout motion" },
                { name: "Radix UI", version: "Primitives", role: "Accessible dialogs & menus" },
                { name: "Three.js / R3F", version: "WebGL", role: "Interactive 3D scenes" },
                { name: "Future UI Icons", version: "304+", role: "Animated SVG icon library" },
                { name: "TypeScript", version: "5+", role: "End-to-end strict types" },
              ].map((t) => (
                <div
                  key={t.name}
                  className="p-4 rounded-[12px] border border-border bg-card/40 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {t.name}
                    </span>
                    <span className="font-mono text-[11px] text-primary">
                      {t.version}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Start Terminal */}
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Quick Start
                </h2>
                <p className="text-sm text-muted-foreground">
                  Initialize tokens once, then add any component in seconds.
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-[8px] border border-border bg-muted/40 gap-1">
                {(["npm", "pnpm", "bun"] as const).map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setRunner(pm)}
                    className={cn(
                      "h-8 px-3 rounded-[4px] font-mono text-xs transition-colors cursor-pointer",
                      runner === pm
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[12px] border border-border bg-card/60 overflow-hidden divide-y divide-border">
              <div className="px-4 py-3 bg-muted/30 flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">
                  terminal · {runner}
                </span>
              </div>
              <div className="p-4 sm:p-6 font-mono text-sm space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 overflow-x-auto">
                    <span className="text-primary select-none">$</span>
                    <span className="whitespace-nowrap">{execPrefix} init</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(`${execPrefix} init`, "gs-init")}
                    aria-label="Copy init command"
                    className="h-8 w-8 rounded-[8px] border border-border bg-background hover:bg-muted inline-flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                  >
                    {copiedId === "gs-init" ? (
                      <CheckIcon className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <CopyIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 pt-4 border-t border-border/60">
                  <div className="flex items-center gap-3 overflow-x-auto">
                    <span className="text-primary select-none">$</span>
                    <span className="whitespace-nowrap">
                      {execPrefix} add button card modal
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(`${execPrefix} add button card modal`, "gs-add")
                    }
                    aria-label="Copy add command"
                    className="h-8 w-8 rounded-[8px] border border-border bg-background hover:bg-muted inline-flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                  >
                    {copiedId === "gs-add" ? (
                      <CheckIcon className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <CopyIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Project Structure */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Generated Structure
            </h2>
            <div className="rounded-[12px] border border-border bg-card/60 p-6 font-mono text-xs text-foreground/85 leading-loose overflow-x-auto">
              <pre>{`your-project/
├── src/
│   ├── app/
│   │   ├── globals.css          # Obsidian & Alabaster tokens + @theme inline
│   │   └── layout.tsx           # Geist Sans + JetBrains Mono fonts
│   ├── components/
│   │   ├── ui/                  # Installed reusable Future UI components
│   │   └── internal/            # App-specific helpers & wrappers
│   └── lib/
│       └── utils.ts             # cn() class-merging utility
└── tsconfig.json                # @/* path alias configured`}</pre>
            </div>
          </section>

          {/* Next Steps */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                title: "Browse Directory",
                desc: `Explore all ${totalCount}+ components with live interactive previews.`,
                href: "/components",
              },
              {
                title: "Theming System",
                desc: "Inspect Obsidian & Alabaster tokens and 10 color variants.",
                href: "/components?tab=theming",
              },
              {
                title: "Read Full Docs",
                desc: "CLI reference, Pro modules, icons, and architecture rules.",
                href: "/docs",
              },
            ].map((n) => (
              <Link
                key={n.title}
                href={n.href}
                className="p-6 rounded-[12px] border border-border bg-card/40 hover:border-foreground/40 transition-colors flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {n.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {n.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-primary">
                  <span>Open</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </section>
        </div>
      )}

      {/* ───────────────────────── INSTALLATION ───────────────────────── */}
      {activeTab === "installation" && (
        <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <header className="space-y-4 pb-8 border-b border-border/60">
            <Badge
              variant="outline"
              shape="rounded"
              spacing="2x"
              className="font-mono-label text-[11px] inline-flex items-center gap-2"
            >
              <PackageCheckIcon className="w-3 h-3 text-primary" />
              <span>CLI Distribution</span>
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
              Installation
            </h1>
            <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
              Zero black-box runtime dependencies. Initialize your tokens once
              and pull individual React 19 components straight into your source
              tree.
            </p>
          </header>

          {/* 3-Step Guide */}
          <section className="space-y-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Three Steps to Production
            </h2>
            <div className="space-y-4">
              {[
                {
                  step: "01",
                  title: "Initialize Your Workspace",
                  desc: "Sets up Tailwind CSS v4 @theme tokens, Obsidian & Alabaster CSS variables, clsx + tailwind-merge, and verifies your @/* path alias.",
                  cmd: `${execPrefix} init`,
                  copyId: "inst-step1",
                },
                {
                  step: "02",
                  title: "Install Components by Slug",
                  desc: "Downloads standalone .tsx files into src/components/ui/ and installs any required peer packages like framer-motion or @radix-ui automatically.",
                  cmd: `${execPrefix} add button card modal toast`,
                  copyId: "inst-step2",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="p-6 rounded-[12px] border border-border bg-card/40 space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <span className="h-8 w-8 rounded-full border border-border bg-background flex items-center justify-center font-mono text-xs font-semibold text-primary shrink-0">
                      {s.step}
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-semibold text-foreground">
                        {s.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {s.desc}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-[8px] border border-border bg-background font-mono text-sm flex items-center justify-between gap-4">
                    <span className="truncate">
                      <span className="text-primary mr-2">$</span>
                      {s.cmd}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(s.cmd, s.copyId)}
                      aria-label={`Copy ${s.title} command`}
                      className="h-8 w-8 rounded-[8px] border border-border bg-muted/40 hover:bg-muted inline-flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                    >
                      {copiedId === s.copyId ? (
                        <CheckIcon className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <CopyIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}

              {/* Step 3 Code */}
              <div className="p-6 rounded-[12px] border border-border bg-card/40 space-y-4">
                <div className="flex items-start gap-4">
                  <span className="h-8 w-8 rounded-full border border-border bg-background flex items-center justify-center font-mono text-xs font-semibold text-primary shrink-0">
                    03
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      Import &amp; Theme Uniformly
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Every interactive component shares{" "}
                      <code className={inlineCode}>variant</code>,{" "}
                      <code className={inlineCode}>color</code>,{" "}
                      <code className={inlineCode}>theme</code>,{" "}
                      <code className={inlineCode}>shape</code>, and{" "}
                      <code className={inlineCode}>spacing</code> props out of
                      the box.
                    </p>
                  </div>
                </div>
                <div className="rounded-[8px] border border-border bg-background overflow-hidden">
                  <div className="px-4 py-3 border-b border-border bg-muted/30 flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">
                      src/app/page.tsx
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `import { Button } from "@/components/ui/button";\nimport { Card } from "@/components/ui/card";\n\nexport default function Page() {\n  return (\n    <Card variant="outline" shape="rounded" spacing="4x">\n      <Button variant="solid" color="default">\n        Get Started\n      </Button>\n    </Card>\n  );\n}`,
                          "inst-import"
                        )
                      }
                      aria-label="Copy example usage"
                      className="h-8 w-8 rounded-[8px] border border-border bg-background hover:bg-muted inline-flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {copiedId === "inst-import" ? (
                        <CheckIcon className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <CopyIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <pre className="p-4 font-mono text-xs sm:text-sm text-foreground/85 overflow-x-auto leading-relaxed">{`import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Page() {
  return (
    <Card variant="outline" shape="rounded" spacing="4x">
      <Button variant="solid" color="default">
        Get Started
      </Button>
    </Card>
  );
}`}</pre>
                </div>
              </div>
            </div>
          </section>

          {/* CLI Reference Table */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              CLI Reference
            </h2>
            <div className="rounded-[12px] border border-border bg-card/40 divide-y divide-border overflow-hidden">
              {[
                {
                  cmd: "npx futureuikit init",
                  desc: "Configure Tailwind v4 tokens, globals.css, utils.ts, and @/* alias.",
                },
                {
                  cmd: "npx futureuikit add <slug>",
                  desc: "Install a free MIT component directly into src/components/ui/.",
                },
                {
                  cmd: "npx futureuikit add <a> <b>",
                  desc: "Batch-install multiple components in a single pass.",
                },
                {
                  cmd: "npx futureuikit list",
                  desc: "Print all free registry slugs available for CLI download.",
                },
              ].map((c) => (
                <div
                  key={c.cmd}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <code className={inlineCode}>{c.cmd}</code>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {c.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Real-World Use Cases */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Built for Real Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  icon: LayoutGridIcon,
                  title: "SaaS Dashboards",
                  desc: "Data tables, command palettes, sidebars, auth flows, and toast alerts.",
                },
                {
                  icon: BotIcon,
                  title: "AI Applications",
                  desc: "Streaming chat panels, workflow builders, and interactive prompt controls.",
                },
                {
                  icon: RocketIcon,
                  title: "Product Launches",
                  desc: "3D hero scenes, glass panels, marquees, and conversion-ready CTAs.",
                },
                {
                  icon: BookOpenIcon,
                  title: "Documentation Portals",
                  desc: "Code blocks, sticky TOCs, tabbed guides, and keyboard-friendly search.",
                },
                {
                  icon: CreditCardIcon,
                  title: "Member & Billing Portals",
                  desc: "Subscription toggles, license views, and clean account settings.",
                },
                {
                  icon: MonitorIcon,
                  title: "Multi-Brand Design Systems",
                  desc: "One predictable 10-color × 6-theme API across every UI module.",
                },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="p-5 rounded-[12px] border border-border bg-card/40 space-y-2"
                  >
                    <Icon className="w-5 h-5 text-primary" />
                    <h3 className="font-display text-sm font-semibold text-foreground">
                      {b.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {b.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ───────────────────────── CORE PHILOSOPHY ───────────────────────── */}
      {activeTab === "philosophy" && (
        <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <header className="space-y-4 pb-8 border-b border-border/60">
            <Badge
              variant="outline"
              shape="rounded"
              spacing="2x"
              className="font-mono-label text-[11px] inline-flex items-center gap-2"
            >
              <LayersIcon className="w-3 h-3 text-primary" />
              <span>Architecture</span>
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
              Core Philosophy
            </h1>
            <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
              Every decision in Future UI—from source distribution to zero drop
              shadows and strict 4x geometry—is engineered so your UI stays
              cohesive, fast, and completely yours.
            </p>
          </header>

          {/* Architectural Principles */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Five Non-Negotiable Rules
            </h2>
            <div className="rounded-[12px] border border-border bg-card/40 divide-y divide-border">
              {[
                {
                  num: "01",
                  title: "Source Code Over Black-Box Packages",
                  desc: "Every component copies directly into src/components/ui/ as clean TypeScript. No hidden wrappers, no breaking upstream upgrades.",
                },
                {
                  num: "02",
                  title: "Zero Drop Shadows — Depth via Hairlines & Contrast",
                  desc: "Future UI avoids heavy drop shadows. Elevation comes from crisp 1px borders, rings, surface layering, and subtle backdrop blur.",
                },
                {
                  num: "03",
                  title: "Strict 4x Geometry & Monochrome Default",
                  desc: "Every spacing step, padding, and border-radius follows multiples of 4px, defaulting to clean Black & White (color='default') with 10 optional accents.",
                },
                {
                  num: "04",
                  title: "Composite-Only Motion",
                  desc: "Animations use Framer Motion and CSS transitions on GPU-composited properties (transform, opacity) with reduced-motion respect.",
                },
                {
                  num: "05",
                  title: "Universal Cross-Component API",
                  desc: "Combine any components side by side and switch variant, color, theme, shape, or spacing uniformly across the entire app.",
                },
              ].map((pr) => (
                <div
                  key={pr.num}
                  className="p-6 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6"
                >
                  <span className="font-mono text-xl font-bold text-primary shrink-0">
                    {pr.num}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      {pr.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {pr.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* System Layers */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              System Architecture
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  layer: "01 · Tokens",
                  title: "Obsidian & Alabaster",
                  desc: "CSS variables in globals.css mapped via Tailwind v4 @theme inline.",
                },
                {
                  layer: "02 · Primitives",
                  title: "Radix + CVA",
                  desc: "Accessible headless primitives paired with unified variant props.",
                },
                {
                  layer: "03 · Motion",
                  title: "Framer Motion + Icons",
                  desc: "Spring physics and 304+ custom animated SVG icons in @/icons.",
                },
                {
                  layer: "04 · Delivery",
                  title: "CLI & Registry",
                  desc: "Metadata-synced registry serving clean code on demand.",
                },
              ].map((l) => (
                <div
                  key={l.layer}
                  className="p-6 rounded-[12px] border border-border bg-card/40 space-y-2"
                >
                  <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                    {l.layer}
                  </span>
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {l.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {l.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ───────────────────────── THEMING ───────────────────────── */}
      {activeTab === "theming" && (
        <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <header className="space-y-4 pb-8 border-b border-border/60">
            <Badge
              variant="outline"
              shape="rounded"
              spacing="2x"
              className="font-mono-label text-[11px] inline-flex items-center gap-2"
            >
              <DropletsIcon className="w-3 h-3 text-primary" />
              <span>Design System</span>
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
              Theming
            </h1>
            <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
              Every Future UI component responds to a single, predictable prop
              API backed by Tailwind CSS v4 tokens and our Obsidian &amp;
              Alabaster + Electric Indigo/Violet palette.
            </p>
          </header>

          {/* Universal Props Matrix */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Universal Component Props
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  prop: "variant",
                  values: "solid · outline · ghost · link",
                  desc: "Visual surface treatment across buttons, cards, badges, and inputs.",
                },
                {
                  prop: "color",
                  values: "default (B&W) + 9 accents",
                  desc: "Defaults to crisp Black & White; supports 10 unified light/dark palettes.",
                },
                {
                  prop: "theme",
                  values: "default · modern · clean · futuristic · brutal · halftone",
                  desc: "Controls backdrop blur, 4px brutal borders, or dot-grid textures uniformly.",
                },
                {
                  prop: "shape",
                  values: "default · square · rounded · sharp",
                  desc: "Applies consistent 4x corner radius logic across every UI element.",
                },
                {
                  prop: "spacing",
                  values: "default · 2x · 4x · 6x · 8x",
                  desc: "Strict 4px multiplier scale for predictable rhythm and alignment.",
                },
                {
                  prop: "elevation",
                  values: "1px hairline · ring-1 · backdrop-blur",
                  desc: "Zero drop shadows—depth comes from borders and surface contrast.",
                },
              ].map((item) => (
                <div
                  key={item.prop}
                  className="p-5 rounded-[12px] border border-border bg-card/40 space-y-2"
                >
                  <code className={inlineCode}>{item.prop}</code>
                  <p className="font-mono text-xs text-foreground pt-1">
                    {item.values}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 10 Color Swatches */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              10 Standard Component Colors
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {TEN_COLORS.map((c) => (
                <div
                  key={c.name}
                  className="p-3 rounded-[8px] border border-border bg-card/40 flex items-center gap-3"
                >
                  <span className={cn("w-3 h-3 rounded-full shrink-0", c.dot)} />
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-foreground">
                      {c.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {c.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Light & Dark Token Values */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Obsidian &amp; Alabaster Tokens (globals.css)
            </h2>
            <div className="rounded-[12px] border border-border bg-card/40 overflow-x-auto">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="p-4 text-foreground font-semibold">Variable</th>
                    <th className="p-4 text-foreground font-semibold">Light (:root)</th>
                    <th className="p-4 text-foreground font-semibold">Dark (.dark)</th>
                    <th className="p-4 text-muted-foreground font-medium">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {PALETTE_TOKENS.map((row) => (
                    <tr key={row.var}>
                      <td className="p-4 text-foreground font-medium whitespace-nowrap">
                        {row.var}
                      </td>
                      <td className="p-4 text-muted-foreground whitespace-nowrap">
                        {row.light}
                      </td>
                      <td className="p-4 text-muted-foreground whitespace-nowrap">
                        {row.dark}
                      </td>
                      <td className="p-4 font-sans text-muted-foreground">
                        {row.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4x Border Radius Scale */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              4x Radius Scale
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "4px", cls: "rounded-[4px]", use: "Inline badges & code" },
                { label: "8px", cls: "rounded-[8px]", use: "Buttons & inputs" },
                { label: "12px", cls: "rounded-[12px]", use: "Cards & panels" },
                { label: "Full", cls: "rounded-full", use: "Pills & avatars" },
              ].map((r) => (
                <div
                  key={r.label}
                  className="p-4 rounded-[12px] border border-border bg-card/40 flex items-center gap-4"
                >
                  <div
                    className={cn(
                      "w-12 h-12 border border-primary/40 bg-primary/15 shrink-0",
                      r.cls
                    )}
                  />
                  <div>
                    <div className="font-mono text-xs font-semibold text-foreground">
                      {r.label}
                    </div>
                    <div className="font-mono text-[11px] text-primary">
                      {r.cls}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {r.use}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ───────────────────────── TYPOGRAPHY ───────────────────────── */}
      {activeTab === "typography" && (
        <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <header className="space-y-4 pb-8 border-b border-border/60">
            <Badge
              variant="outline"
              shape="rounded"
              spacing="2x"
              className="font-mono-label text-[11px] inline-flex items-center gap-2"
            >
              <TypeIcon className="w-3 h-3 text-primary" />
              <span>Typography</span>
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
              Typography
            </h1>
            <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
              Paired geometric sans-serif headings (Geist Sans) with crisp
              technical monospace labels (JetBrains Mono) for high readability
              in light and dark modes.
            </p>
          </header>

          {/* Font Families */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Font Families
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  title: "Display",
                  font: "font-display",
                  tag: "Aa",
                  preview: "Geist Sans",
                  desc: "Tight tracking for hero headlines, section titles, and interface headers.",
                  cls: 'className="font-display"',
                  id: "typo-font-1",
                },
                {
                  title: "Body",
                  font: "font-body-md",
                  tag: "Aa",
                  preview: "Geist Sans",
                  desc: "Balanced line-height and contrast for documentation and UI copy.",
                  cls: 'className="font-body-md"',
                  id: "typo-font-2",
                },
                {
                  title: "Monospace",
                  font: "font-mono",
                  tag: "{ }",
                  preview: "JetBrains Mono",
                  desc: "Tabular numbers, CLI snippets, token names, and micro-labels.",
                  cls: 'className="font-mono"',
                  id: "typo-font-3",
                },
              ].map((f) => (
                <div
                  key={f.id}
                  className="p-6 rounded-[12px] border border-border bg-card/40 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <div className={cn("text-4xl text-foreground", f.font)}>
                      {f.tag}
                    </div>
                    <div>
                      <h3 className={cn("text-lg font-semibold text-foreground", f.font)}>
                        {f.title}
                      </h3>
                      <p className="font-mono text-xs text-primary">{f.preview}</p>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {f.desc}
                    </p>
                  </div>
                  <div className="p-3 rounded-[8px] border border-border bg-background font-mono text-[11px] text-muted-foreground flex items-center justify-between gap-2">
                    <span className="truncate">{f.cls}</span>
                    <button
                      type="button"
                      onClick={() => copyText(f.cls, f.id)}
                      className="text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                    >
                      {copiedId === f.id ? (
                        <CheckIcon className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <CopyIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Heading Scale */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Heading Scale
            </h2>
            <div className="rounded-[12px] border border-border bg-card/40 divide-y divide-border">
              {[
                {
                  level: "H1",
                  text: "Display Headline",
                  cls: "text-4xl font-semibold tracking-tight",
                  meta: "36px–48px · SemiBold",
                },
                {
                  level: "H2",
                  text: "Section Title",
                  cls: "text-2xl sm:text-3xl font-semibold tracking-tight",
                  meta: "24px–30px · SemiBold",
                },
                {
                  level: "H3",
                  text: "Panel Heading",
                  cls: "text-xl font-semibold",
                  meta: "20px · SemiBold",
                },
                {
                  level: "H4",
                  text: "Card / Component Title",
                  cls: "text-base font-semibold",
                  meta: "16px · SemiBold",
                },
              ].map((h, i) => (
                <div
                  key={h.level}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] text-primary">
                      {h.level} · {h.meta}
                    </span>
                    <div className={cn("font-display text-foreground", h.cls)}>
                      {h.text}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(h.cls, `typo-h-${i}`)}
                    className="h-9 px-3 rounded-[8px] border border-border bg-background hover:bg-muted font-mono text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    {copiedId === `typo-h-${i}` ? (
                      <CheckIcon className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <CopyIcon className="w-3 h-3" />
                    )}
                    <span>Copy classes</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ───────────────────────── COLOR PALETTE ───────────────────────── */}
      {activeTab === "colors" && (
        <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <header className="space-y-4 pb-8 border-b border-border/60">
            <Badge
              variant="outline"
              shape="rounded"
              spacing="2x"
              className="font-mono-label text-[11px] inline-flex items-center gap-2"
            >
              <LinkIcon className="w-3 h-3 text-primary" />
              <span>Palette</span>
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
              Color Palette
            </h1>
            <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
              Future UI uses the{" "}
              <strong className="font-semibold text-foreground">
                Obsidian &amp; Alabaster + Electric Indigo / Violet
              </strong>{" "}
              signature palette in <code className={inlineCode}>globals.css</code>
              , paired with 10 standardized color props across all components.
            </p>
          </header>

          {/* Semantic Swatches */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Semantic Design Tokens
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PALETTE_TOKENS.map((c) => (
                <div
                  key={c.var}
                  className="p-5 rounded-[12px] border border-border bg-card/40 flex items-start gap-4"
                >
                  <div
                    className={cn(
                      "w-12 h-12 rounded-[8px] shrink-0 border border-border",
                      c.cls
                    )}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-foreground">
                        {c.var}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(`var(${c.var})`, `col-${c.var}`)}
                        className="text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                        aria-label={`Copy ${c.var}`}
                      >
                        {copiedId === `col-${c.var}` ? (
                          <CheckIcon className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <CopyIcon className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">{c.role}</p>
                    <p className="font-mono text-[11px] text-foreground/75">
                      Light: {c.light} · Dark: {c.dark}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 10 Component Accents */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Component Color Variants
            </h2>
            <p className="text-sm text-muted-foreground">
              Pass any of these 10 values to the{" "}
              <code className={inlineCode}>color</code> prop. Defaults to{" "}
              <code className={inlineCode}>&quot;default&quot;</code> (Black
              &amp; White).
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {TEN_COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => copyText(`color="${c.name}"`, `cprop-${c.name}`)}
                  className="p-4 rounded-[12px] border border-border bg-card/40 hover:border-foreground/40 transition-colors text-left space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className={cn("w-4 h-4 rounded-full", c.dot)} />
                    {copiedId === `cprop-${c.name}` ? (
                      <CheckIcon className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <CopyIcon className="w-3 h-3 text-muted-foreground" />
                    )}
                  </div>
                  <div className="font-mono text-xs font-semibold text-foreground">
                    {c.name}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
