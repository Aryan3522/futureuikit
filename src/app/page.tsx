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
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getFaqItems } from "@/data/faq-data";
import { getRegistryStats } from "@/lib/registry-stats";
import {
  DISCORD_URL,
  GITHUB_URL,
  LICENSE_URL,
  LINKEDIN_URL,
  MOTION_DOCS_URL,
  NEXTJS_DOCS_URL,
  NPM_URL,
  PACKAGE_VERSION,
  PUBLISHED_DATE,
  RADIX_DOCS_URL,
  REACT_DOCS_URL,
  SITE_NAME,
  SITE_URL,
  TAILWIND_DOCS_URL,
  THREEJS_DOCS_URL,
  UPDATED_DATE,
} from "@/lib/site-config";

// Resolved at build time on the server — never shipped to the client.
const registryStats = getRegistryStats();
const FAQ_ITEMS = getFaqItems(registryStats);

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: `${SITE_NAME} — React 19 & Next.js Component Library`,
  url: SITE_URL,
  datePublished: PUBLISHED_DATE,
  dateModified: UPDATED_DATE,
  inLanguage: "en-US",
  author: {
    "@type": "Person",
    name: "Aryan Hooda",
    url: GITHUB_URL,
    sameAs: [GITHUB_URL, LINKEDIN_URL],
  },
  publisher: {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
  },
  citation: [
    REACT_DOCS_URL,
    NEXTJS_DOCS_URL,
    TAILWIND_DOCS_URL,
    MOTION_DOCS_URL,
    RADIX_DOCS_URL,
    THREEJS_DOCS_URL,
  ],
};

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <JourneyProgress />
      <main className="relative z-10">
        {/* 00 — ARRIVAL */}
        <HeroSection
          registryCount={registryStats.registryCount}
          totalLibraryCount={registryStats.totalLibraryCount}
          iconsCount={registryStats.iconsCount}
        />

        {/* PROVENANCE & RELEASE METADATA */}
        <section
          aria-label="Release details and authorship"
          className="border-t border-border/50 bg-muted/20 px-4 sm:px-6 lg:px-8 py-4"
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono-label text-muted-foreground">
            <li>
              Maintained by{" "}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary underline underline-offset-4 transition-colors"
              >
                <strong className="font-semibold">Aryan Hooda</strong>
              </a>
            </li>
            <li>
              Release{" "}
              <a
                href={NPM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary underline underline-offset-4 transition-colors"
              >
                <strong className="font-semibold">v{PACKAGE_VERSION}</strong>
              </a>
            </li>
            <li>
              Published{" "}
              <time dateTime={PUBLISHED_DATE} className="text-foreground font-medium">
                May 3, 2026
              </time>
            </li>
            <li>
              Last updated{" "}
              <time dateTime={UPDATED_DATE} className="text-foreground font-medium">
                December 17, 2026
              </time>
            </li>
            <li>
              License{" "}
              <a
                href={LICENSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary underline underline-offset-4 transition-colors"
              >
                MIT Open Source
              </a>
            </li>
          </ul>
        </section>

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
                  INSTALL REACT 19 COMPONENTS{" "}
                  <span className="text-primary">WITH ONE CLI COMMAND.</span>
                </>
              }
              description={
                <>
                  No bloated package to fight or version lock-in. The{" "}
                  <strong className="font-semibold text-foreground">Future UI CLI</strong>{" "}
                  writes clean{" "}
                  <strong className="font-semibold text-foreground">React 19</strong>{" "}
                  +{" "}
                  <strong className="font-semibold text-foreground">Tailwind CSS 4</strong>{" "}
                  source files directly into your repository.
                </>
              }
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

            <div className="mt-10 space-y-4">
              <h3 className="font-display text-xl font-medium text-foreground">
                How the Future UI CLI Installs Source-Owned Components
              </h3>
              <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 list-none p-0 m-0">
                <li className="rounded-[14px] border border-border/70 bg-background/70 p-5 space-y-2">
                  <span className="font-mono-label text-xs text-primary font-semibold">
                    01 · INITIALIZE TOKENS
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Run <strong className="text-foreground font-mono text-xs">npx futureuikit init</strong> to configure{" "}
                    <strong className="text-foreground font-medium">Tailwind CSS 4</strong> design variables, dark mode, and the <code className="font-mono text-xs">cn</code> utility.
                  </p>
                </li>
                <li className="rounded-[14px] border border-border/70 bg-background/70 p-5 space-y-2">
                  <span className="font-mono-label text-xs text-primary font-semibold">
                    02 · ADD COMPONENTS
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Run <strong className="text-foreground font-mono text-xs">npx futureuikit add &lt;slug&gt;</strong> to copy any of{" "}
                    <strong className="text-foreground font-medium">{registryStats.registryCount} free MIT components</strong> directly into{" "}
                    <code className="font-mono text-xs">src/components/ui</code>.
                  </p>
                </li>
                <li className="rounded-[14px] border border-border/70 bg-background/70 p-5 space-y-2">
                  <span className="font-mono-label text-xs text-primary font-semibold">
                    03 · SHIP WITH ZERO BLOAT
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Customize props across{" "}
                    <strong className="text-foreground font-medium">10 colors and 6 themes</strong> with{" "}
                    <strong className="text-foreground font-medium">0 kB library runtime overhead</strong>.
                  </p>
                </li>
              </ol>
            </div>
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
                  Built for real-world{" "}
                  <span className="text-primary">React 19 and Next.js</span>{" "}
                  products.
                </h2>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
                Stop spending days rebuilding tables, navbars, auth flows, and
                modals from scratch. Drop in production modules powered by{" "}
                <strong className="text-foreground font-medium">Framer Motion</strong> and{" "}
                <strong className="text-foreground font-medium">Radix UI</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {[
                {
                  icon: LayoutIcon,
                  tag: "SaaS & Dashboards",
                  title: "Admin Panels and SaaS Portals",
                  desc: "Ship responsive sidebars, data tables, command palettes, search inputs, and toast notifications that feel fast from day one.",
                  href: "/components",
                  cta: "Explore UI primitives",
                },
                {
                  icon: BotIcon,
                  tag: "AI Applications",
                  title: "AI Copilots and Workflow UIs",
                  desc: "Drop in streaming AI chat interfaces, workflow builders, animated loaders, and structured prompt controls without reinventing state.",
                  href: "/components",
                  cta: "View AI & interactive",
                },
                {
                  icon: RocketIcon,
                  tag: "Product Launches",
                  title: "High-Converting Product Launch Sites",
                  desc: "Combine 3D hero scenes, glass panels, interactive cards, pricing blocks, and FAQs to launch sites that stand out immediately.",
                  href: "/components",
                  cta: "Browse launch blocks",
                },
                {
                  icon: LayersIcon,
                  tag: "Design Systems",
                  title: "Unified 10-Color and 6-Theme System",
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
                  LIVE INTERACTIVE 3D &amp;{" "}
                  <span className="text-primary">REACT COMPONENT SHOWCASE.</span>
                </>
              }
              description="Everything below is running in your browser right now — 3D showcases, workflow builders, AI chat. Scroll through the gallery."
            />
          </div>
          <LazyShowcase />
        </section>

        {/* 03 — THE NUMBERS */}
        <section
          data-journey="numbers"
          className="py-24 px-4 sm:px-6 lg:px-8 w-full border-t border-border/50 bg-muted/20 dark:bg-foreground/[0.015]"
        >
          <div className="w-full space-y-16">
            <div>
              <JourneyChapter
                number="03"
                eyebrow="The Numbers"
                title={
                  <>
                    LIVE REGISTRY METRICS AND{" "}
                    <span className="text-primary">ARCHITECTURE COMPARISON.</span>
                  </>
                }
                description={`Fetched directly from the Future UI registry — ${registryStats.registryCount} free downloadable components, ${registryStats.totalLibraryCount}+ total library items, and ${registryStats.iconsCount}+ animated icons ready to drop into your app.`}
                align="center"
              />
              <RegistryStatsSection initialStats={registryStats} />
            </div>

            {/* Comparative Specifications Table for AI & Developer Clarity */}
            <div className="w-full space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="font-display text-2xl sm:text-3xl font-light text-foreground">
                    How Future UI CLI Compares to Traditional npm UI Packages
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-2xl">
                    Concrete specifications verified from{" "}
                    <strong className="text-foreground font-medium">Future UI v{PACKAGE_VERSION}</strong>{" "}
                    and its public registry index.
                  </p>
                </div>
                <Link
                  href="/components"
                  className="inline-flex items-center gap-2 min-h-11 px-4 rounded-full border border-border/70 bg-background/70 hover:border-primary/50 hover:bg-primary/10 transition-colors font-mono-label text-xs uppercase tracking-wider text-foreground self-start lg:self-auto shrink-0"
                >
                  <span>Browse All {registryStats.totalLibraryCount}+ Components</span>
                  <ArrowRightIcon className="w-4 h-4 text-primary" />
                </Link>
              </div>

              <Table variant="striped" hoverable color="indigo">
                <TableCaption>
                  Comparison of Future UI source-owned CLI distribution versus packaged runtime UI libraries.
                </TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Specification</TableHead>
                    <TableHead>Future UI (CLI Source-Owned)</TableHead>
                    <TableHead>Traditional npm UI Packages</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Free CLI Components</TableCell>
                    <TableCell>
                      <strong>{registryStats.registryCount} MIT components</strong> across {registryStats.categories.length} categories
                    </TableCell>
                    <TableCell>Requires installing entire runtime bundle</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Total Library &amp; Icons</TableCell>
                    <TableCell>
                      <strong>{registryStats.totalLibraryCount}+ components</strong> ({registryStats.premiumCount} Pro) &amp;{" "}
                      <strong>{registryStats.iconsCount}+ animated icons</strong>
                    </TableCell>
                    <TableCell>Icons usually require separate third-party installs</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Runtime Wrapper Overhead</TableCell>
                    <TableCell>
                      <strong>0 kB</strong> — editable TSX copied into <code className="font-mono text-xs">src/components/ui</code>
                    </TableCell>
                    <TableCell>15–90+ kB locked runtime dependency</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Unified Theme Matrix</TableCell>
                    <TableCell>
                      <strong>{registryStats.colorThemesCount} color palettes</strong> × <strong>6 themes</strong> × <strong>4 shapes</strong> × <strong>5 spacing steps</strong>
                    </TableCell>
                    <TableCell>Per-component overrides or fixed theme tokens</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Core Stack &amp; Runtime</TableCell>
                    <TableCell>
                      <strong>React 19</strong>, <strong>Next.js 16</strong>, <strong>Tailwind CSS 4</strong>, <strong>Framer Motion</strong>,{" "}
                      <strong>Radix UI</strong>
                    </TableCell>
                    <TableCell>Often coupled to legacy CSS-in-JS runtimes</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Node.js &amp; Licensing</TableCell>
                    <TableCell>Node.js &gt;= 18.18.0 · Free MIT core + optional Pro plan</TableCell>
                    <TableCell>Varies by vendor</TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              {/* Authoritative Stack Citations */}
              <GlassPanel
                variant="subtle"
                className="rounded-[16px] p-6 sm:p-8 space-y-4"
              >
                <h3 className="font-display text-lg font-medium text-foreground">
                  Official Technology Stack and Documentation References
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    <a
                      href={REACT_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:text-primary underline underline-offset-4 transition-colors font-medium"
                    >
                      React 19 Documentation
                    </a>{" "}
                    — Server &amp; Client Component model
                  </li>
                  <li>
                    <a
                      href={NEXTJS_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:text-primary underline underline-offset-4 transition-colors font-medium"
                    >
                      Next.js App Router Docs
                    </a>{" "}
                    — Routing, SSR &amp; metadata APIs
                  </li>
                  <li>
                    <a
                      href={TAILWIND_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:text-primary underline underline-offset-4 transition-colors font-medium"
                    >
                      Tailwind CSS v4 Docs
                    </a>{" "}
                    — CSS-first theme variables
                  </li>
                  <li>
                    <a
                      href={MOTION_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:text-primary underline underline-offset-4 transition-colors font-medium"
                    >
                      Motion (Framer Motion)
                    </a>{" "}
                    — Physics springs &amp; layout transitions
                  </li>
                  <li>
                    <a
                      href={RADIX_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:text-primary underline underline-offset-4 transition-colors font-medium"
                    >
                      Radix UI Primitives
                    </a>{" "}
                    — WAI-ARIA accessible primitives
                  </li>
                  <li>
                    <a
                      href={THREEJS_DOCS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:text-primary underline underline-offset-4 transition-colors font-medium"
                    >
                      Three.js Documentation
                    </a>{" "}
                    — WebGL &amp; React Three Fiber scenes
                  </li>
                </ul>
              </GlassPanel>
            </div>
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
                HOW THE FUTURE UI{" "}
                <span className="text-primary">DESIGN SYSTEM WORKS.</span>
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
                    Every <strong className="text-foreground font-medium">Future UI</strong> component — free and premium alike — supports{" "}
                    <strong className="text-foreground font-medium">10 built-in color themes</strong> across light and dark modes, so you can drop them straight into any website or software.
                  </p>
                  <ul className="text-xs sm:text-sm text-muted-foreground space-y-1.5 list-disc pl-5 pt-1">
                    <li>
                      <strong className="text-foreground font-medium">10 colors:</strong> default, blue, emerald, rose, amber, violet, indigo, sky, slate, orange
                    </li>
                    <li>
                      <strong className="text-foreground font-medium">6 themes &amp; 4 shapes:</strong> default, modern, clean, futuristic, brutal, halftone
                    </li>
                  </ul>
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
                <h3 className="font-display text-2xl">
                  Ready-to-Use Next.js App Router Pages
                </h3>
                <p className="font-display text-muted-foreground">
                  Built for <strong className="text-foreground font-medium">React 19</strong> and{" "}
                  <strong className="text-foreground font-medium">Next.js App Router</strong>. Ship full sections,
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
                  Free MIT Core &amp; Affordable Pro
                </h3>
                <p className="font-display text-muted-foreground">
                  Built on <strong className="text-foreground font-medium">Radix UI</strong> primitives. Use {registryStats.registryCount}{" "}
                  components free under MIT, or unlock {registryStats.premiumCount} flagship paid components
                  with a monthly or yearly plan.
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
                  <h3 className="font-display text-2xl">
                    Zero-Bloat CLI Source Distribution
                  </h3>
                  <p className="font-display text-muted-foreground">
                    No bloated npm packages. Install exactly what you need
                    directly into your codebase using the custom{" "}
                    <strong className="text-foreground font-medium">futureuikit CLI</strong>.
                  </p>
                  <ul className="text-xs sm:text-sm text-muted-foreground space-y-1 list-disc pl-5">
                    <li>Automatic peer dependency detection &amp; installation</li>
                    <li>Auto-creates <code className="font-mono text-xs">lib/utils.ts</code> and CSS design tokens</li>
                  </ul>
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
                  WHAT FRONTEND ENGINEERS{" "}
                  <span className="text-primary">SAY ABOUT FUTURE UI.</span>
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
                FREQUENTLY ASKED QUESTIONS{" "}
                <span className="text-primary">ABOUT FUTURE UI.</span>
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
              START BUILDING THE <InteractiveFuture /> WITH FUTURE UI.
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
