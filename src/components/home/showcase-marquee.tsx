import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShowcaseItem {
  slug: string;
  title: string;
  category: string;
  tier: "Free · MIT" | "Pro";
  wireframe: React.ReactNode;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    slug: "ai-chat",
    title: "AI Chat Interface",
    category: "Application",
    tier: "Pro",
    wireframe: (
      <div className="flex flex-col gap-2.5 w-full max-w-[260px]">
        <div className="self-end rounded-lg bg-foreground/10 px-3 py-1.5 text-[10px] font-mono text-foreground/80">
          Build a pricing grid
        </div>
        <div className="self-start rounded-lg border border-border bg-background px-3 py-2 space-y-1.5 w-[88%]">
          <div className="h-1.5 w-3/4 rounded-full bg-primary/50" />
          <div className="h-1.5 w-full rounded-full bg-foreground/15" />
          <div className="h-1.5 w-2/3 rounded-full bg-foreground/15" />
        </div>
        <div className="mt-1 flex items-center justify-between rounded-lg border border-border bg-background px-2.5 py-1.5">
          <div className="h-1.5 w-24 rounded-full bg-foreground/15" />
          <div className="h-4 w-4 rounded-md bg-primary" />
        </div>
      </div>
    ),
  },
  {
    slug: "workflow-builder",
    title: "Workflow Builder",
    category: "Board",
    tier: "Pro",
    wireframe: (
      <div className="flex items-center justify-center gap-3 w-full">
        <div className="rounded-lg border border-border bg-background p-2.5 w-20 space-y-1.5">
          <div className="h-1.5 w-10 rounded-full bg-primary" />
          <div className="h-1.5 w-full rounded-full bg-foreground/15" />
        </div>
        <div className="h-px w-5 bg-border" />
        <div className="rounded-lg border border-primary/50 bg-background p-2.5 w-24 space-y-1.5">
          <div className="h-1.5 w-12 rounded-full bg-foreground/80" />
          <div className="h-1.5 w-full rounded-full bg-foreground/15" />
        </div>
        <div className="h-px w-5 bg-border" />
        <div className="rounded-lg border border-border bg-background p-2.5 w-20 space-y-1.5">
          <div className="h-1.5 w-8 rounded-full bg-foreground/40" />
          <div className="h-1.5 w-full rounded-full bg-foreground/15" />
        </div>
      </div>
    ),
  },
  {
    slug: "bento-grid",
    title: "Bento Grid",
    category: "Layout",
    tier: "Free · MIT",
    wireframe: (
      <div className="grid grid-cols-3 gap-2 w-full max-w-[260px]">
        <div className="col-span-2 h-14 rounded-lg border border-border bg-background p-2.5 flex flex-col justify-between">
          <div className="h-1.5 w-10 rounded-full bg-primary/70" />
          <div className="h-1.5 w-3/4 rounded-full bg-foreground/15" />
        </div>
        <div className="h-14 rounded-lg border border-border bg-background p-2.5" />
        <div className="h-11 rounded-lg border border-border bg-background p-2.5" />
        <div className="col-span-2 h-11 rounded-lg border border-border bg-background p-2.5 flex items-center gap-2">
          <div className="h-4 w-4 rounded-md bg-muted border border-border" />
          <div className="h-1.5 w-20 rounded-full bg-foreground/20" />
        </div>
      </div>
    ),
  },
  {
    slug: "command-palette",
    title: "Command Palette",
    category: "Navigation",
    tier: "Pro",
    wireframe: (
      <div className="w-full max-w-[250px] rounded-xl border border-border bg-background overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-border/70">
          <div className="h-1.5 w-24 rounded-full bg-foreground/25" />
          <span className="font-mono text-[9px] text-muted-foreground border border-border rounded px-1">⌘K</span>
        </div>
        <div className="p-2 space-y-1">
          <div className="flex items-center gap-2 rounded-md bg-muted/60 px-2 py-1.5">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <div className="h-1.5 w-20 rounded-full bg-foreground/50" />
          </div>
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="h-2 w-2 rounded-full bg-border" />
            <div className="h-1.5 w-16 rounded-full bg-foreground/20" />
          </div>
        </div>
      </div>
    ),
  },
  {
    slug: "pricing",
    title: "Pricing Section",
    category: "Layout",
    tier: "Free · MIT",
    wireframe: (
      <div className="grid grid-cols-3 gap-2 w-full max-w-[260px] items-end">
        <div className="h-20 rounded-lg border border-border bg-background p-2 space-y-1.5">
          <div className="h-1.5 w-8 rounded-full bg-foreground/25" />
          <div className="h-2.5 w-10 rounded bg-foreground/15" />
          <div className="h-1.5 w-full rounded-full bg-foreground/10" />
        </div>
        <div className="h-24 rounded-lg border border-primary/50 bg-background p-2 space-y-1.5">
          <div className="h-1.5 w-10 rounded-full bg-primary" />
          <div className="h-2.5 w-12 rounded bg-foreground/75" />
          <div className="h-1.5 w-full rounded-full bg-foreground/15" />
          <div className="h-4 w-full rounded bg-primary/90 mt-2" />
        </div>
        <div className="h-20 rounded-lg border border-border bg-background p-2 space-y-1.5">
          <div className="h-1.5 w-8 rounded-full bg-foreground/25" />
          <div className="h-2.5 w-10 rounded bg-foreground/15" />
          <div className="h-1.5 w-full rounded-full bg-foreground/10" />
        </div>
      </div>
    ),
  },
  {
    slug: "kanban",
    title: "Kanban Board",
    category: "Board",
    tier: "Pro",
    wireframe: (
      <div className="grid grid-cols-3 gap-2 w-full max-w-[260px]">
        {[2, 3, 1].map((rows, colIdx) => (
          <div key={colIdx} className="rounded-lg border border-border/70 bg-muted/40 p-1.5 space-y-1.5">
            <div className="h-1 w-8 rounded-full bg-foreground/30" />
            {Array.from({ length: rows }).map((_, rIdx) => (
              <div
                key={rIdx}
                className={cn(
                  "h-5 rounded border bg-background",
                  colIdx === 1 && rIdx === 0 ? "border-primary/50" : "border-border"
                )}
              />
            ))}
          </div>
        ))}
      </div>
    ),
  },
  {
    slug: "terminal",
    title: "Terminal",
    category: "Application",
    tier: "Pro",
    wireframe: (
      <div className="w-full max-w-[250px] rounded-xl border border-border bg-background overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-border/70">
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
        </div>
        <div className="p-3 space-y-1.5 font-mono text-[10px]">
          <p className="text-foreground/85">$ npx futureuikit init</p>
          <p className="text-primary">✓ Tokens configured</p>
          <p className="text-muted-foreground">$ npx futureuikit add button</p>
        </div>
      </div>
    ),
  },
  {
    slug: "calendar",
    title: "Calendar",
    category: "Utility",
    tier: "Free · MIT",
    wireframe: (
      <div className="w-full max-w-[230px] rounded-xl border border-border bg-background p-2.5 space-y-2">
        <div className="flex justify-between items-center">
          <div className="h-1.5 w-14 rounded-full bg-foreground/60" />
          <div className="flex gap-1">
            <div className="h-3 w-3 rounded border border-border" />
            <div className="h-3 w-3 rounded border border-border" />
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-3.5 rounded-[3px]",
                i === 9 ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </div>
      </div>
    ),
  },
];

function ShowcaseCards({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div
      aria-hidden={duplicate || undefined}
      className="flex shrink-0 gap-5 pr-5 pb-2"
    >
      {SHOWCASE_ITEMS.map((item) => (
        <Link
          key={`${duplicate ? "dup" : "main"}-${item.slug}`}
          href={`/components/${item.slug}`}
          tabIndex={duplicate ? -1 : undefined}
          className="group mb-6 flex w-[360px] sm:w-[440px] lg:w-[480px] shrink-0 flex-col rounded-2xl border border-border bg-card overflow-hidden transition-colors duration-200 hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {/* Architectural Preview Frame (lightweight pure CSS, zero 3D) */}
          <div className="relative flex h-[230px] sm:h-[260px] items-center justify-center border-b border-border/70 bg-muted/25 p-6 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(hsl(var(--foreground) / 0.04) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.04) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="relative z-10 w-full flex items-center justify-center scale-[1.12] sm:scale-[1.2] transition-transform duration-300 group-hover:scale-[1.16] sm:group-hover:scale-[1.24]">
              {item.wireframe}
            </div>
          </div>

          {/* Caption Row */}
          <div className="flex items-center justify-between gap-4 px-6 py-5">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h3 className="font-display text-base font-semibold tracking-tight text-foreground truncate">
                  {item.title}
                </h3>
                <span
                  className={cn(
                    "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium",
                    item.tier === "Pro"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-muted/60 text-muted-foreground"
                  )}
                >
                  {item.tier}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground truncate">
                {item.category} · components/ui/{item.slug}.tsx
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export function ShowcaseMarquee() {
  return (
    <section
      aria-label="Component showcase"
      className="pt-6 pb-16 sm:pt-8 md:pt-10 md:pb-20 border-b border-border/60 overflow-hidden"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 mb-10 text-center space-y-2.5">
        <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Showcase
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tighter text-foreground">
          Production UI, ready to drop in.
        </h2>
        <p className="mx-auto max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
          Lightweight, theme-consistent primitives and flagship application blocks—preview any component and copy the source straight into your repo.
        </p>
      </div>

      {/* Marquee locked to global 1400px container spine with edge fade masks */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="group/showcase relative w-full overflow-hidden rounded-2xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-background to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-background to-transparent z-10"
          />
          <div className="flex w-max showcase-marquee-track motion-reduce:animate-none">
            <ShowcaseCards />
            <ShowcaseCards duplicate />
          </div>
        </div>
      </div>
    </section>
  );
}
