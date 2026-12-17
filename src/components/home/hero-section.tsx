import React from "react";
import Link from "next/link";
import { HeroParallaxGlow } from "./hero-parallax-glow";
import { GlowyButton } from "@/components/ui/glowy-button";
import { Magnetic } from "./magnetic";
import { BookOpenIcon } from "@/icons";

export function HeroSection({
  registryCount = 95,
  totalLibraryCount = 116,
  iconsCount = 304,
}: {
  registryCount?: number;
  totalLibraryCount?: number;
  iconsCount?: number;
}) {
  return (
    <section
      aria-label="Hero"
      data-journey="hero"
      className="relative min-h-[calc(100vh-64px)] flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Scroll-driven parallax glow — isolated client boundary */}
      <HeroParallaxGlow />

      {/* Architectural grid — pure CSS, zero JS */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground) / 0.06) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.06) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          opacity: 0.55,
          maskImage:
            "radial-gradient(ellipse 90% 70% at 50% 40%, black 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 70% at 50% 40%, black 40%, transparent 100%)",
        }}
      />

      {/* Soft vignette so hero text stays crisp over background glow */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 52%, hsl(var(--background) / 0.6) 0%, transparent 70%)",
        }}
      />

      {/* Clean Centered Hero Content */}
      <div className="relative z-10 text-center max-w-4xl mx-auto w-full flex flex-col items-center gap-6">
        {/* 1. Top Pill */}
        <div className="hero-badge inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-border bg-muted/60 backdrop-blur-sm font-mono-label text-[11px] sm:text-xs text-foreground/80 tracking-[0.08em] sm:tracking-[0.12em] max-w-full text-center">
          <span
            className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0"
            aria-hidden="true"
          />
          <span>
            {registryCount} Free MIT Components · {totalLibraryCount}+ Total ·{" "}
            {iconsCount}+ Icons
          </span>
        </div>

        {/* 2. Bold Heading: Who This Library Is For */}
        <h1 className="hero-headline font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.06] text-foreground">
          REACT 19 &amp; NEXT.JS COMPONENT LIBRARY{" "}
          <span className="text-primary">FOR BUILDERS WHO SHIP.</span>
        </h1>

        {/* 3. Small Concise Details & Library Counts */}
        <div className="hero-sub flex flex-col items-center gap-4 max-w-xl mx-auto">
          <p className="font-display text-sm sm:text-base text-muted-foreground leading-relaxed">
            Built with <strong className="font-semibold text-foreground">Tailwind CSS 4</strong> and{" "}
            <strong className="font-semibold text-foreground">Framer Motion</strong> for frontend engineers and product teams who want clean,{" "}
            <strong className="font-semibold text-foreground">source-owned components</strong> for{" "}
            <strong className="font-semibold text-foreground">SaaS dashboards</strong> and{" "}
            <strong className="font-semibold text-foreground">AI apps</strong>.
          </p>
          <p className="font-mono-label text-xs text-muted-foreground/90 tracking-wide">
            {registryCount} CLI components · {totalLibraryCount}+ blocks ·{" "}
            {iconsCount}+ animated icons · 10 colors × 6 themes
          </p>
        </div>

        {/* 4. Two Properly Aligned Buttons */}
        <div className="hero-ctas flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto pt-2">
          <Magnetic className="w-full sm:w-auto flex justify-center">
            <Link href="/components" className="w-full sm:w-auto inline-flex justify-center">
              <GlowyButton
                asDiv
                spacing="6x"
                color="indigo"
                className="w-full sm:w-auto font-label-caps text-xs tracking-[0.16em]"
              >
                EXPLORE COMPONENTS
              </GlowyButton>
            </Link>
          </Magnetic>
          <Magnetic className="w-full sm:w-auto flex justify-center">
            <Link
              href="/docs"
              className="h-12 w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-background/70 border border-border text-foreground font-label-caps text-xs font-bold tracking-[0.16em] px-8 rounded-full hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-200 whitespace-nowrap"
            >
              <BookOpenIcon className="w-4 h-4 shrink-0" />
              <span>READ DOCS</span>
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
