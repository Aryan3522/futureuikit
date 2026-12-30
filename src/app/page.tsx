import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroSection } from "@/components/home/hero-section";
import { ShowcaseMarquee } from "@/components/home/showcase-marquee";
import { FeaturedBento } from "@/components/home/featured-bento";
import { RegistryStatsSection } from "@/components/home/registry-stats";
import { ComponentsMarquee } from "@/components/home/components-marquee";
import { FAQ } from "@/components/ui/faq";
import { GlowyButton } from "@/components/ui/glowy-button";
import { Button } from "@/components/ui/button";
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
  LINKEDIN_URL,
  MENDSPIRE_URL,
  MOTION_DOCS_URL,
  NEXTJS_DOCS_URL,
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
    "@id": `${MENDSPIRE_URL}#organization`,
    name: "MendSpire",
    url: MENDSPIRE_URL,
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
    <div className="min-h-screen bg-background text-foreground overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <main id="main-content">
        {/* 01 — Lightweight Hero (announcement pill, H1, CTAs, stack icons, MendSpire provenance) */}
        <HeroSection
          registryCount={registryStats.registryCount}
          totalLibraryCount={registryStats.totalLibraryCount}
          iconsCount={registryStats.iconsCount}
        />

        {/* 02 — Component Showcase Marquee (zero 3D, pure CSS infinite loop) */}
        <ShowcaseMarquee />

        {/* 03 — Featured Architecture Bento (6-col asymmetric grid + interactive CLI terminal) */}
        <FeaturedBento
          registryCount={registryStats.registryCount}
          colorThemesCount={registryStats.colorThemesCount}
        />

        {/* 04 — Registry Metrics & Specification Comparison */}
        <section
          aria-label="Registry metrics and specifications"
          className="py-16 md:py-20 border-b border-border/60"
        >
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center space-y-2.5">
              <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Live Registry
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tighter text-foreground">
                Built for speed, scale, and ownership.
              </h2>
              <p className="mx-auto max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
                Verified specifications from Future UI v{PACKAGE_VERSION}—source-owned CLI distribution versus packaged runtime UI bundles.
              </p>
            </div>

            <RegistryStatsSection initialStats={registryStats} />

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
                    <strong>0 kB</strong> — editable TSX copied into <code className="font-mono text-xs">components/ui</code>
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
                  <TableCell className="font-medium">Core Stack &amp; Licensing</TableCell>
                  <TableCell>
                    React 19, Next.js 16, Tailwind CSS 4, Motion, Radix UI · MIT core + optional Pro
                  </TableCell>
                  <TableCell>Varies by vendor</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </section>

        {/* 05 — Community Voices (honest 4-col masonry wired to real Supabase testimonials) */}
        <ComponentsMarquee />

        {/* 06 — FAQ (aligned to global 1400px container spine with 12-col editorial split) */}
        <section
          aria-label="Frequently asked questions"
          className="py-16 md:py-20 border-b border-border/60"
        >
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3 lg:sticky lg:top-[calc(var(--header-height)+2rem)]">
              <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                FAQ
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tighter text-foreground leading-[1.1]">
                Frequently asked questions.
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                Everything you need to know about CLI installation, MIT licensing, theming, and Pro plans.
              </p>
              <div className="pt-2">
                <Link
                  href="/docs"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors"
                >
                  <span>Read the full docs</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8 min-w-0">
              <FAQ items={FAQ_ITEMS} color="default" variant="card" />
            </div>
          </div>
        </section>

        {/* 07 — Restrained Final CTA (locked to global 1400px container spine) */}
        <section aria-label="Get started" className="py-16 md:py-20">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-border bg-muted/20 px-6 py-14 sm:px-12 sm:py-16 text-center space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tighter text-foreground text-balance">
                Start building with Future UI today.
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
                Install clean React 19 &amp; Tailwind CSS 4 source files straight into your project with one CLI command.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                <Link
                  href="/components"
                  className="w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                >
                  <GlowyButton
                    asDiv
                    color="indigo"
                    shape="default"
                    spacing="default"
                    className="w-full sm:w-auto min-w-[232px] h-11 px-8 text-sm font-semibold"
                  >
                    Explore Components
                  </GlowyButton>
                </Link>
                <Button
                  asChild
                  variant="outline"
                  color="default"
                  shape="rounded"
                  className="w-full sm:w-auto h-11 px-7 text-sm font-medium"
                >
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Join Discord
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
