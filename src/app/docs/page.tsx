import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/icons";
import { ArrowUpRight, CheckCircle2, Crown, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardBadge,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Code } from "@/components/ui/typography";
import { DocsQuickStart } from "@/components/docs/DocsQuickStart";
import { DocsThemePlayground } from "@/components/docs/DocsThemePlayground";
import {
  DocsCliAndStructureTabs,
  DocsIconsAndToastsTabs,
} from "@/components/docs/DocsEssentialsTabs";
import { DocsFaqAccordion } from "@/components/docs/DocsFaqAccordion";
import { DocsToc } from "@/components/docs/DocsToc";
import { componentsList } from "@/data/component-library-data";
import { getRegistryStats } from "@/lib/registry-stats";
import {
  DISCORD_URL,
  GITHUB_URL,
  LICENSE_URL,
  NPM_URL,
  PACKAGE_VERSION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site-config";

const stats = getRegistryStats();

const directoryCategories = (() => {
  const counts = new Map<string, number>();
  for (const item of componentsList) {
    counts.set(item.type, (counts.get(item.type) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
})();

export const metadata: Metadata = {
  title: "Documentation",
  description: `Documentation for Future UI v${PACKAGE_VERSION} — ${stats.registryCount} free MIT components, ${stats.totalLibraryCount}+ total UI blocks, ${stats.iconsCount}+ animated icons, CLI reference, and unified ${stats.colorThemesCount}-color / 6-theme design system for Next.js, React 19, and Tailwind CSS 4.`,
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    type: "article",
    url: `${SITE_URL}/docs`,
    siteName: SITE_NAME,
    title: `Documentation | ${SITE_NAME}`,
    description: `Everything you need to start building with Future UI: CLI setup, unified theming props, icons, toasts, and registry API.`,
    images: ["/og-image.png"],
  },
};

const ON_THIS_PAGE = [
  { id: "overview", label: "Overview" },
  { id: "quick-start", label: "Quick Start" },
  { id: "cli", label: "CLI & Files" },
  { id: "design-system", label: "Design System" },
  { id: "extras", label: "Icons & Toasts" },
  { id: "categories", label: "Categories" },
  { id: "faq", label: "License & FAQ" },
] as const;

const inlineCodeClass =
  "font-mono-label text-[0.85em] font-medium px-1 py-1 rounded-[4px] bg-muted/80 text-foreground border border-border/60";

export default function DocsPage() {
  return (
    <div className="w-full flex items-start gap-8 pb-0">
      {/* Main Reading Column (takes remaining space between equal w-64 left & right columns) */}
      <article className="select-text min-w-0 w-full flex-1 space-y-16">
        {/* Hero */}
        <header className="space-y-6 pt-2">
          <p className="font-mono-label text-xs uppercase tracking-[0.16em] text-foreground/65">
            Documentation · v{PACKAGE_VERSION}
          </p>

          <div className="space-y-4">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.08]">
              Build React &amp; Next.js interfaces you completely own.
            </h1>
            <p className="text-lg sm:text-[1.1875rem] text-foreground/75 leading-relaxed">
              Future UI is a CLI-powered component system for Next.js, React 19, and Tailwind CSS 4. Copy clean{" "}
              <Code className={inlineCodeClass}>.tsx</Code> source files directly into your repo—designed for SaaS dashboards, AI products, and high-converting launches with Framer Motion, Radix UI, and one unified theme API.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild variant="solid" color="default" size="md">
              <a href="#quick-start">
                Get Started
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </a>
            </Button>
            <Button asChild variant="outline" color="default" size="md">
              <Link href="/components">
                Browse {stats.totalLibraryCount}+ Components
              </Link>
            </Button>
          </div>

          {/* Typographic Metadata Strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-y border-border/60 py-6">
            <div>
              <dt className="text-[13px] font-medium text-foreground/65">Free Registry</dt>
              <dd className="text-2xl font-semibold tracking-tight tabular-nums text-foreground mt-1">
                {stats.registryCount}{" "}
                <span className="text-[13px] font-normal text-foreground/65">MIT</span>
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-foreground/65">Total Catalog</dt>
              <dd className="text-2xl font-semibold tracking-tight tabular-nums text-foreground mt-1">
                {stats.totalLibraryCount}+{" "}
                <span className="text-[13px] font-normal text-foreground/65">
                  ({stats.premiumCount} Pro)
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-foreground/65">Animated Icons</dt>
              <dd className="text-2xl font-semibold tracking-tight tabular-nums text-foreground mt-1">
                {stats.iconsCount}+
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-foreground/65">Design Tokens</dt>
              <dd className="text-2xl font-semibold tracking-tight tabular-nums text-foreground mt-1">
                {stats.colorThemesCount} × 6{" "}
                <span className="text-[13px] font-normal text-foreground/65">
                  colors / themes
                </span>
              </dd>
            </div>
          </dl>
        </header>

        {/* 01 — Overview & Prerequisites */}
        <section id="overview" className="scroll-mt-24 space-y-8">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              What Future UI is
            </h2>
            <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
              Instead of installing a black-box UI package, Future UI gives you editable source code designed to work together seamlessly across an entire app.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  01 · Ownership
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground">
                  Source lives in your repo
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/75 leading-relaxed">
                  Files land in <Code className={inlineCodeClass}>components/ui/</Code>. Zero runtime lock-in—only bundle what you add.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2.5">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  02 · Cohesive API
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground">
                  Unified across components
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/75 leading-7">
                  Every component shares <Code className={inlineCodeClass}>variant</Code>,{" "}
                  <Code className={inlineCodeClass}>color</Code>,{" "}
                  <Code className={inlineCodeClass}>theme</Code>,{" "}
                  <Code className={inlineCodeClass}>shape</Code>, and{" "}
                  <Code className={inlineCodeClass}>spacing</Code>.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2.5">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  03 · Modern Stack
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground">
                  Motion, 3D &amp; dark mode
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/75 leading-relaxed">
                  Framer Motion physics, Radix UI accessibility, Three.js / R3F scenes, and automatic dark/light parity.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="border-t border-border/50 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <Card
                variant="outline"
                color="emerald"
                theme="default"
                shape="default"
                spacing="4x"
                className="h-full min-w-0 bg-emerald-500/[0.03] dark:bg-emerald-500/[0.04]"
              >
                <CardHeader className="p-5 gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant="secondary"
                      color="emerald"
                      spacing="2x"
                      className="font-mono-label text-[11px]"
                    >
                      Free · MIT
                    </Badge>
                    <span className="font-mono-label text-xs text-foreground/65">
                      {stats.registryCount} components · {stats.iconsCount}+ icons
                    </span>
                  </div>
                  <CardTitle className="font-display text-lg font-semibold tracking-tight flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>Free Public Registry</span>
                  </CardTitle>
                  <CardDescription className="text-[15px] text-foreground/80 leading-relaxed">
                    MIT-licensed primitives, buttons, cards, forms, navigation, loaders, and page sections installable via CLI.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card
                variant="outline"
                color="amber"
                theme="default"
                shape="default"
                spacing="4x"
                className="h-full min-w-0 bg-amber-500/[0.03] dark:bg-amber-500/[0.04]"
              >
                <CardHeader className="p-5 gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant="secondary"
                      color="amber"
                      spacing="2x"
                      className="font-mono-label text-[11px]"
                    >
                      Paid · PRO
                    </Badge>
                    <span className="font-mono-label text-xs text-foreground/65">
                      {stats.premiumCount} flagship modules
                    </span>
                  </div>
                  <CardTitle className="font-display text-lg font-semibold tracking-tight flex items-center gap-2 text-amber-700 dark:text-amber-300">
                    <Crown className="size-4 shrink-0" />
                    <span>Flagship Premium</span>
                  </CardTitle>
                  <CardDescription className="text-[15px] text-foreground/80 leading-relaxed">
                    Complex modules—AI Chat, Kanban, Workflow Builder, Rich Text Editor, and 3D WebGL scenes—previewable in the{" "}
                    <Link href="/components" className="text-foreground font-medium underline underline-offset-4">
                      Components Gallery
                    </Link>
                    .
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>

          <div className="border-t border-border/50 pt-4 text-sm text-foreground/75 leading-relaxed">
            <span className="font-semibold text-foreground">Prerequisites:</span>{" "}
            Node.js 18.18+ · Next.js 15/16 or React 19 + Vite · Tailwind CSS 4 · TypeScript or JavaScript
          </div>
        </section>

        {/* 02 — Quick Start */}
        <section id="quick-start" className="scroll-mt-24 border-t border-border/50 pt-12 space-y-6">
          <div className="space-y-2.5">
            <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              Quick start
            </h2>
            <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
              Set up Future UI and render your first components in under two minutes.
            </p>
          </div>

          <DocsQuickStart />
        </section>

        {/* 03 — CLI, File Map & API */}
        <section id="cli" className="scroll-mt-24 border-t border-border/50 pt-12 space-y-6">
          <div className="space-y-2.5">
            <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              CLI reference &amp; project structure
            </h2>
            <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
              Switch tabs to inspect every CLI command, where generated files live, and the JSON registry endpoints.
            </p>
          </div>

          <DocsCliAndStructureTabs registryCount={stats.registryCount} />
        </section>

        {/* 04 — Unified Design System */}
        <section id="design-system" className="scroll-mt-24 border-t border-border/50 pt-12 space-y-6">
          <div className="space-y-2.5">
            <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              Unified design system
            </h2>
            <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
              Every component exposes the same customization props so combining multiple components keeps one consistent theme across your entire website.
            </p>
          </div>

          <DocsThemePlayground />

          <div className="rounded-[12px] border border-border/70 bg-card/50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-label text-xs uppercase tracking-wider text-foreground font-semibold">
                Signature Palette · Obsidian &amp; Alabaster + Electric Indigo / Violet
              </span>
              <span className="font-mono-label text-[11px] text-muted-foreground">
                Defined in src/app/globals.css
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { name: "Alabaster Bg", token: "--background (light)", swatch: "#FCFCFE" },
                { name: "Obsidian Bg", token: "--background (dark)", swatch: "#050507" },
                { name: "Ink / Chalk", token: "--foreground", swatch: "#09090B / #F5F5F5" },
                { name: "Hairline Border", token: "--border", swatch: "#E1E1E6 / #27272C" },
                { name: "Electric Indigo", token: "--primary", swatch: "#3B41EE / #7479F7" },
                { name: "Luminous Violet", token: "--secondary", swatch: "#7C3AED / #AE85FA" },
              ].map((c) => (
                <div key={c.name} className="p-3 rounded-[8px] border border-border/60 bg-background/60 space-y-1">
                  <div className="text-xs font-semibold text-foreground">{c.name}</div>
                  <div className="font-mono-label text-[10px] text-muted-foreground">{c.token}</div>
                  <div className="font-mono-label text-[10px] text-foreground/80">{c.swatch}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch pt-2">
            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2.5">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  01 · Defaults
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground">
                  Black &amp; white default
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/75 leading-7">
                  Omitting <Code className={inlineCodeClass}>color</Code> defaults to{" "}
                  <Code className={inlineCodeClass}>&quot;default&quot;</Code> in both light and dark modes.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2.5">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  02 · Elevation
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground">
                  Zero drop shadows
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/75 leading-relaxed">
                  Depth uses crisp 1px borders, rings, backdrop blur, and surface contrast rather than heavy shadows.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2.5">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  03 · Overrides
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground">
                  Full override power
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/75 leading-7">
                  Customize freely with <Code className={inlineCodeClass}>className</Code>, Tailwind v4 tokens, or{" "}
                  <Code className={inlineCodeClass}>customColor</Code> on effects.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* 05 — Icons & Toasts */}
        <section id="extras" className="scroll-mt-24 border-t border-border/50 pt-12 space-y-6">
          <div className="space-y-2.5">
            <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              Animated icons &amp; toast notifications
            </h2>
            <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
              Drop-in animated icons via <Code className={inlineCodeClass}>futureuikit/icons</Code> and Radix-powered toast alerts.
            </p>
          </div>

          <DocsIconsAndToastsTabs iconsCount={stats.iconsCount} />
        </section>

        {/* 06 — Categories */}
        <section id="categories" className="scroll-mt-24 border-t border-border/50 pt-12 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-foreground leading-snug">
                Component categories
              </h2>
              <p className="text-[15px] sm:text-base text-foreground/75">
                {stats.totalLibraryCount}+ components across {directoryCategories.length} categories.
              </p>
            </div>
            <Link
              href="/components"
              className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:underline underline-offset-4"
            >
              View all in gallery
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {directoryCategories.map((cat) => (
              <Link
                key={cat.category}
                href={`/components?tab=components&category=${encodeURIComponent(cat.category)}`}
                className="inline-flex items-center gap-2 h-9 rounded-full border border-border/70 bg-background px-4 text-sm font-medium text-foreground hover:border-foreground/50 transition-colors"
              >
                <span>{cat.category}</span>
                <Badge variant="secondary" color="default" spacing="2x" className="px-2 py-0 text-xs">
                  {cat.count}
                </Badge>
              </Link>
            ))}
          </div>
        </section>

        {/* 07 — License, Privacy & FAQ */}
        <section id="faq" className="scroll-mt-24 border-t border-border/50 pt-12 space-y-8">
          <div className="space-y-2.5">
            <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              License, privacy &amp; FAQ
            </h2>
            <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
              Clear answers on licensing, privacy, and day-to-day usage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2.5">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  License · MIT
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0" />
                  <span>MIT Open Source Core</span>
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/80 leading-relaxed">
                  All {stats.registryCount} registry components and {stats.iconsCount}+ icons are free for personal and commercial projects under the{" "}
                  <a href={LICENSE_URL} target="_blank" rel="noreferrer" className="text-foreground font-medium underline underline-offset-4">
                    MIT License
                  </a>
                  .
                </CardDescription>
              </CardHeader>
            </Card>

            <Card
              variant="outline"
              color="default"
              theme="default"
              shape="default"
              spacing="4x"
              className="h-full min-w-0 bg-card/60"
            >
              <CardHeader className="p-5 gap-2.5">
                <CardBadge tone="neutral" className="w-fit font-mono-label text-[11px]">
                  Privacy First
                </CardBadge>
                <CardTitle className="text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
                  <Lock className="size-4 shrink-0" />
                  <span>Zero CLI Telemetry</span>
                </CardTitle>
                <CardDescription className="text-[15px] text-foreground/80 leading-relaxed">
                  No tracking or cookies in the CLI—your code stays local. Read our{" "}
                  <Link href="/privacy" className="text-foreground font-medium underline underline-offset-4">
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link href="/terms" className="text-foreground font-medium underline underline-offset-4">
                    Terms
                  </Link>
                  .
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <DocsFaqAccordion
            registryCount={stats.registryCount}
            premiumCount={stats.premiumCount}
            iconsCount={stats.iconsCount}
          />

          <div className="border-t border-border/50 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-foreground/75">
              Need help or want to contribute?
            </p>
            <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
              <Link href="/components" className="text-foreground hover:underline underline-offset-4">
                Components Gallery
              </Link>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="text-foreground/70 hover:text-foreground transition-colors">
                GitHub
              </a>
              <a href={NPM_URL} target="_blank" rel="noreferrer" className="text-foreground/70 hover:text-foreground transition-colors">
                npm
              </a>
              <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="text-foreground/70 hover:text-foreground transition-colors">
                Discord
              </a>
            </div>
          </div>
        </section>
      </article>

      {/* Sticky Right TOC with active section tracking */}
      <DocsToc items={ON_THIS_PAGE} />
    </div>
  );
}
