import React from "react";
import Link from "next/link";
import { BookOpenIcon, ChevronRightIcon } from "@/icons";
import {
  GITHUB_URL,
  LICENSE_URL,
  MENDSPIRE_URL,
  NPM_URL,
  PACKAGE_VERSION,
} from "@/lib/site-config";

const STACK_ITEMS = [
  {
    name: "React 19",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7" aria-hidden="true">
        <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    name: "Next.js",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M9 16V8l7.5 10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 8v5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "TypeScript",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-7 h-7" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M7.5 11.5h4.5M9.75 11.5V17" strokeLinecap="round" />
        <path d="M16.5 12.2c-.4-.5-1-.7-1.6-.7-1 0-1.7.5-1.7 1.2 0 1.8 3.6.9 3.6 3 0 .8-.7 1.4-1.9 1.4-.9 0-1.6-.3-2-.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: "Tailwind CSS 4",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7" aria-hidden="true">
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.5 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12z" />
      </svg>
    ),
  },
  {
    name: "Framer Motion",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
        <path d="M5 4h14l-7 7H5V4z" />
        <path d="M5 11h7l7 7H5v-7z" />
        <path d="M5 18h7v4l-7-4z" />
      </svg>
    ),
  },
  {
    name: "Radix UI",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6" aria-hidden="true">
        <path d="M12 24a6 6 0 1 1 0-12v12zM12 0H6v6h6V0z" />
        <circle cx="15" cy="6" r="3" />
      </svg>
    ),
  },
] as const;

export function HeroSection({
  registryCount = 91,
  iconsCount = 303,
}: {
  registryCount?: number;
  totalLibraryCount?: number;
  iconsCount?: number;
}) {
  return (
    <section
      aria-label="Hero"
      className="relative flex flex-col items-center justify-center pt-20 pb-10 sm:pt-24 sm:pb-12 lg:pt-28 lg:pb-14 overflow-hidden"
    >
      {/* Clean hairline architectural grid (zero JS, zero heavy blur blobs) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground) / 0.05) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 35%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 35%, black 35%, transparent 100%)",
        }}
      />

      {/* Restrained single-palette indigo top aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-[min(90vw,720px)] rounded-full bg-primary/[0.08] blur-3xl"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 flex-col items-center text-center gap-8 sm:gap-9 lg:gap-10">
        {/* Announcement Pill */}
        <Link
          href="/components"
          className="hero-badge group inline-flex max-w-full min-w-0 h-9 sm:h-10 items-center gap-2 sm:gap-2.5 rounded-full border border-border bg-card px-3 sm:px-4 text-xs sm:text-sm font-medium text-foreground transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="h-2 w-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
          <span className="font-mono text-[11px] sm:text-xs text-muted-foreground shrink-0">v{PACKAGE_VERSION}</span>
          <span className="h-4 w-px bg-border shrink-0" aria-hidden="true" />
          <span className="truncate min-w-0">
            {registryCount} free CLI components &amp; {iconsCount}+ animated icons
          </span>
          <ChevronRightIcon className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 shrink-0" />
        </Link>

        {/* Headline */}
        <h1 className="hero-headline max-w-4xl font-display text-5xl sm:text-7xl lg:text-8xl xl:text-[5.5rem] 2xl:text-[6rem] font-semibold tracking-tighter leading-[1.02] text-foreground text-balance">
          UI library for builders who{" "}
          <span className="text-primary">ship fast.</span>
        </h1>

        {/* Concise subheadline */}
        <p className="hero-sub max-w-2xl text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed tracking-tight">
          Copy-paste React 19 components built with{" "}
          <strong className="font-medium text-foreground">Next.js</strong>,{" "}
          <strong className="font-medium text-foreground">TypeScript</strong>,{" "}
          <strong className="font-medium text-foreground">Tailwind CSS 4</strong>, and{" "}
          <strong className="font-medium text-foreground">Motion</strong>. Source-owned via CLI with zero runtime bloat.
        </p>

        {/* Clean paired tactile CTAs (inspired by the footer "Save" clay button, zero drop shadows) */}
        <div className="hero-ctas flex w-full sm:w-auto flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            href="/components"
            className="group inline-flex h-12 sm:h-13 w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-primary px-7 sm:px-8 text-sm sm:text-[15px] font-semibold text-primary-foreground border border-primary border-b-[3px] border-b-black/25 transition-all duration-150 hover:brightness-105 active:border-b active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap"
          >
            <span>Browse Components</span>
            <ChevronRightIcon className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/docs"
            className="inline-flex h-12 sm:h-13 w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-muted px-7 sm:px-8 text-sm sm:text-[15px] font-semibold text-foreground border border-border border-b-[3px] border-b-foreground/25 transition-all duration-150 hover:bg-muted/80 hover:border-foreground/30 active:border-b active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap"
          >
            <BookOpenIcon className="h-4 w-4 shrink-0" />
            <span>Read Docs</span>
          </Link>
        </div>

        {/* Monochrome Tech-Stack Icons Row */}
        <div className="hero-stats flex flex-col items-center gap-5 pt-4">
          <ul
            aria-label="Built with"
            className="flex flex-wrap items-center justify-center gap-8 sm:gap-10 text-muted-foreground"
          >
            {STACK_ITEMS.map((item) => (
              <li
                key={item.name}
                title={item.name}
                aria-label={item.name}
                className="flex items-center justify-center transition-colors duration-150 hover:text-foreground"
              >
                {item.icon}
              </li>
            ))}
          </ul>

          {/* Quiet provenance line with MendSpire ownership */}
          <p className="pt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground/85">
            <span>
              A product of{" "}
              <a
                href={MENDSPIRE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors"
              >
                MendSpire
              </a>
            </span>
            <span aria-hidden="true" className="text-border">·</span>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              Aryan Hooda
            </a>
            <span aria-hidden="true" className="text-border">·</span>
            <a href={NPM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              v{PACKAGE_VERSION}
            </a>
            <span aria-hidden="true" className="text-border">·</span>
            <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              MIT License
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
