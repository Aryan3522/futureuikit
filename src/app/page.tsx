import React from "react";
import Link from "next/link";
import { GlassPanel } from "@/components/ui/glass-panel";
import { GlowyButton } from "@/components/ui/glowy-button";
import {
  ActivityIcon,
  ArrowRightIcon,
  BotIcon,
  CpuIcon,
  LayersIcon,
  LayoutIcon,
  RocketIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/icons";
import { AnimatedTerminal } from "@/components/home/animated-terminal";
import { InteractiveFuture } from "@/components/home/interactive-future";
import { HeroSection } from "@/components/home/hero-section";
import { ComponentsMarquee } from "@/components/home/components-marquee";
import { LazyShowcase } from "@/components/home/lazy-showcase";
import { JourneyChapter, JourneyProgress } from "@/components/home/journey-chapter";
import { TiltPanel } from "@/components/home/tilt-panel";
import { RegistryStatsSection } from "@/components/home/registry-stats";
import { FAQ } from "@/components/ui/faq";
import { getFaqItems } from "@/data/faq-data";
import { getRegistryStats } from "@/lib/registry-stats";
import { DISCORD_URL } from "@/lib/site-config";
import { Agentation } from "agentation";

// Resolved at build time on the server — never shipped to the client.
const registryStats = getRegistryStats();
const FAQ_ITEMS = getFaqItems(registryStats);

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body-md overflow-clip selection:bg-secondary/30 relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {process.env.NODE_ENV === "development" && <Agentation />}
      <JourneyProgress />
      <main className="relative z-10">
        {/* 00 — ARRIVAL */}
        <HeroSection
          registryCount={registryStats.registryCount}
          totalLibraryCount={registryStats.totalLibraryCount}
          iconsCount={registryStats.iconsCount}
        />

        {/* 01 — THE RITUAL: one command */}
        <section
          data-journey="ritual"
          className="py-24 px-4 sm:px-6 lg:px-8 relative bg-muted/40 dark:bg-foreground/2 border-y border-border"
        >
          <div className="w-full">
            <JourneyChapter
              number="01"
              eyebrow="The Ritual"
              title={
                <>
                  ONE COMMAND. <span className="text-primary">FULL OWNERSHIP.</span>
                </>
              }
              description="No bloated package to fight or version lock-in. The Future UI CLI writes clean React 19 + Tailwind CSS 4 source files directly into your repository."
            />
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-border" />
                  <div className="w-3 h-3 rounded-full bg-muted" />
                  <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
                </div>
                <span className="font-mono-label text-xs text-muted-foreground">
                  terminal
                </span>
              </div>
              <span className="font-mono-label text-xs text-muted-foreground">
                bash
              </span>
            </div>
            <GlassPanel variant="heavy" className="p-2 h-75 rounded-[16px]">
              <AnimatedTerminal />
            </GlassPanel>
          </div>
        </section>

        {/* 01B — REAL-WORLD CLARITY: What you can build */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 w-full border-b border-border/50">
          <div className="w-full space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-4 max-w-2xl">
                <span className="inline-block font-mono-label text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Real-World Workflows
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-foreground">
                  Built for the products you ship{" "}
                  <span className="text-primary">in real life.</span>
                </h2>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
                Stop spending days rebuilding tables, navbars, auth flows, and
                modals from scratch. Drop in production modules and customize
                every detail.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {[
                {
                  icon: LayoutIcon,
                  tag: "SaaS & Dashboards",
                  title: "Admin Panels & Portals",
                  desc: "Ship responsive sidebars, data tables, command palettes, search inputs, and toast notifications that feel fast from day one.",
                  href: "/components?tab=components",
                  cta: "Explore UI primitives",
                },
                {
                  icon: BotIcon,
                  tag: "AI Applications",
                  title: "Copilots & Workflow UIs",
                  desc: "Drop in streaming AI chat interfaces, workflow builders, animated loaders, and structured prompt controls without reinventing state.",
                  href: "/components?tab=components",
                  cta: "View AI & interactive",
                },
                {
                  icon: RocketIcon,
                  tag: "Product Launches",
                  title: "High-Converting Sites",
                  desc: "Combine 3D hero scenes, glass panels, interactive cards, pricing blocks, and FAQs to launch sites that stand out immediately.",
                  href: "/components?tab=components",
                  cta: "Browse launch blocks",
                },
                {
                  icon: LayersIcon,
                  tag: "Design Systems",
                  title: "10 Colors × 6 Themes",
                  desc: "Every component shares one predictable variant, color, theme, shape, and spacing API—staying cohesive across light and dark mode.",
                  href: "/docs#design-system",
                  cta: "Read theming guide",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group flex flex-col justify-between gap-6 p-6 rounded-[16px] border border-border/70 bg-card/50 hover:border-foreground/40 hover:bg-muted/30 transition-colors duration-200"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="w-10 h-10 rounded-[12px] border border-border/70 bg-background flex items-center justify-center text-foreground shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-mono-label text-[10px] uppercase tracking-widest text-muted-foreground text-right">
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-medium text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-foreground pt-4 border-t border-border/40">
                      <span>{item.cta}</span>
                      <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 02 — THE ARSENAL: live component showcase (heavy 3D — lazy loaded) */}
        <section data-journey="arsenal" className="relative">
          <div className="w-full px-4 sm:px-6 lg:px-8 pt-24">
            <JourneyChapter
              number="02"
              eyebrow="The Arsenal"
              title={
                <>
                  NOT SCREENSHOTS. <span className="text-primary">LIVE MACHINES.</span>
                </>
              }
              description="Everything below is running in your browser right now — 3D showcases, workflow builders, AI chat. Scroll through the gallery."
            />
          </div>
          <LazyShowcase />
        </section>

        {/* 03 — THE NUMBERS */}
        <section data-journey="numbers" className="py-24 px-4 sm:px-6 lg:px-8 w-full">
          <div className="w-full">
            <JourneyChapter
              number="03"
              eyebrow="The Numbers"
              title={
                <>
                  LIVE FROM THE <span className="text-primary">REGISTRY.</span>
                </>
              }
              description={`Fetched directly from the Future UI registry — ${registryStats.registryCount} free downloadable components, ${registryStats.totalLibraryCount}+ total library items, and ${registryStats.iconsCount}+ animated icons ready to drop into your app.`}
              align="center"
            />
            <RegistryStatsSection initialStats={registryStats} />
          </div>
        </section>

        {/* 04 — THE CRAFT (Bento Grid) */}
        <section
          data-journey="craft"
          className="py-24 px-4 sm:px-6 lg:px-8 w-full border-t border-border/50"
        >
          <JourneyChapter
            number="04"
            eyebrow="The Craft"
            title={
              <>
                THE FUTURE UI <span className="text-primary">ECOSYSTEM.</span>
              </>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Large Card: 10+ Color Themes */}
            <TiltPanel className="md:col-span-8 rounded-[16px]">
              <GlassPanel
                variant="heavy"
                className="h-full p-8 sm:p-10 flex flex-col justify-between group overflow-hidden relative min-h-64 md:min-h-100 rounded-[16px]"
              >
                <div className="space-y-4 relative z-10">
                  <SparklesIcon className="w-8 h-8 text-secondary" />
                  <h3 className="font-display text-2xl">
                    10+ Color Themes on Every Component
                  </h3>
                  <p className="font-display text-muted-foreground max-w-md">
                    Every Future UI component — free and premium alike — supports
                    10+ built-in color themes across light and dark modes, so you
                    can drop them straight into any colored website or software.
                  </p>
                </div>

                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-secondary/10 rounded-full blur-3xl group-hover:bg-secondary/20 transition-all duration-1000" />

                <div className="relative z-10 mt-12 flex flex-wrap items-center gap-2">
                  <span className="font-mono-label text-[10px] border border-border bg-muted/50 px-3 py-1 rounded-[4px] text-muted-foreground">
                    TAILWIND_V4
                  </span>
                  <span className="font-mono-label text-[10px] border border-border bg-muted/50 px-3 py-1 rounded-[4px] text-muted-foreground">
                    FRAMER_MOTION
                  </span>
                  <span className="font-mono-label text-[10px] border border-border bg-muted/50 px-3 py-1 rounded-[4px] text-muted-foreground">
                    10+_THEMES
                  </span>
                </div>
              </GlassPanel>
            </TiltPanel>

            {/* Small Card 1: Ready-to-Use Pages */}
            <TiltPanel className="md:col-span-4 rounded-[16px]">
              <GlassPanel
                variant="heavy"
                className="h-full p-8 sm:p-10 space-y-6 hover:border-secondary/50 transition-colors duration-500 min-h-64 md:min-h-100 flex flex-col justify-center rounded-[16px]"
              >
                <CpuIcon className="w-8 h-8 text-primary" />
                <h3 className="font-display text-2xl">Ready-to-Use Pages</h3>
                <p className="font-display text-muted-foreground">
                  Built for React 19 and Next.js App Router. Ship full sections,
                  dashboards, and interactive pages without boilerplate.
                </p>
              </GlassPanel>
            </TiltPanel>

            {/* Small Card 2: Accessible & Affordable */}
            <TiltPanel className="md:col-span-4 rounded-[16px]">
              <GlassPanel
                variant="heavy"
                className="h-full p-8 sm:p-10 space-y-6 hover:border-secondary/50 transition-colors duration-500 min-h-64 md:min-h-100 flex flex-col justify-center rounded-[16px]"
              >
                <ShieldCheckIcon className="w-8 h-8 text-primary" />
                <h3 className="font-display text-2xl">
                  Free Core &amp; Affordable Pro
                </h3>
                <p className="font-display text-muted-foreground">
                  Built on Radix UI primitives. Use {registryStats.registryCount}{" "}
                  components free under MIT, or unlock flagship paid components
                  with an affordable monthly or yearly plan.
                </p>
              </GlassPanel>
            </TiltPanel>

            {/* Medium Card: CLI Distribution */}
            <TiltPanel className="md:col-span-8 rounded-[16px]">
              <GlassPanel
                variant="heavy"
                className="h-full p-8 sm:p-10 flex flex-col md:flex-row items-center gap-8 min-h-64 md:min-h-100 rounded-[16px]"
              >
                <div className="flex-1 space-y-4">
                  <ActivityIcon className="w-8 h-8 text-secondary" />
                  <h3 className="font-display text-2xl">CLI Distribution</h3>
                  <p className="font-display text-muted-foreground">
                    No bloated npm packages. Install exactly what you need
                    directly into your codebase using the custom futureuikit CLI.
                  </p>
                  <Link href="/components" className="inline-block mt-4">
                    <span className="text-xs font-label-caps text-primary border-b border-border pb-1 hover:border-primary transition-all tracking-widest uppercase">
                      VIEW COMPONENTS
                    </span>
                  </Link>
                </div>
                <div className="w-full md:w-64 h-40 glass-mantle rounded-[12px] flex items-center justify-center overflow-hidden border border-border">
                  <div className="w-full h-full opacity-30 flex items-end gap-1 p-4">
                    <div className="bg-primary w-full h-[20%] rounded-t-[4px] animate-pulse" />
                    <div className="bg-secondary w-full h-[60%] rounded-t-[4px]" />
                    <div
                      className="bg-primary w-full h-[40%] rounded-t-[4px] animate-pulse"
                      style={{ animationDelay: "200ms" }}
                    />
                    <div className="bg-primary w-full h-[80%] rounded-t-[4px]" />
                    <div
                      className="bg-secondary w-full h-[30%] rounded-t-[4px] animate-pulse"
                      style={{ animationDelay: "400ms" }}
                    />
                  </div>
                </div>
              </GlassPanel>
            </TiltPanel>
          </div>
        </section>

        {/* 05 — THE PEOPLE */}
        <section data-journey="people" className="relative border-t border-border/50">
          <div className="w-full px-4 sm:px-6 lg:px-8 pt-24 -mb-8">
            <JourneyChapter
              number="05"
              eyebrow="The People"
              title={
                <>
                  BUILDERS <span className="text-primary">TALK.</span>
                </>
              }
              align="center"
            />
          </div>
          <ComponentsMarquee />
        </section>

        {/* 06 — THE ANSWERS */}
        <section
          data-journey="answers"
          className="py-24 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto"
        >
          <JourneyChapter
            number="06"
            eyebrow="The Answers"
            title={
              <>
                EVERYTHING YOU&apos;D <span className="text-primary">ASK.</span>
              </>
            }
            align="center"
          />
          <FAQ items={FAQ_ITEMS} color="violet" variant="card" />
        </section>

        {/* 07 — THE BEGINNING */}
        <section
          data-journey="beginning"
          className="py-32 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden border-t border-border/50"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-secondary/10 blur-[150px] rounded-full pointer-events-none dark:mix-blend-screen" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-8">
            <span className="font-mono-label text-xs uppercase tracking-[0.28em] text-violet-600 dark:text-violet-400">
              07 — The Beginning
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-light text-foreground">
              READY TO BUILD THE <InteractiveFuture />?
            </h2>
            <p className="font-display text-lg text-muted-foreground max-w-xl mx-auto">
              Stop building generic websites. Start using Future UI to create
              stunning, interactive, and fast web applications today.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/components"
                className="w-full sm:w-auto inline-flex justify-center"
              >
                <GlowyButton
                  asDiv
                  spacing="6x"
                  color="indigo"
                  className="w-full sm:w-auto text-xs font-label-caps tracking-[0.16em]"
                >
                  GET STARTED
                </GlowyButton>
              </Link>
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 w-full sm:w-auto inline-flex items-center justify-center px-8 rounded-full border border-border bg-background/60 hover:bg-foreground hover:text-background font-label-caps text-xs font-bold tracking-[0.16em] transition-colors duration-200 whitespace-nowrap"
              >
                JOIN DISCORD
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
