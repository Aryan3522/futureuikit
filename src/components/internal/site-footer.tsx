"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Package,
  RotateCcw,
  Terminal,
  Zap,
} from "lucide-react";
import {
  FooterToybox,
  type ToyboxGravityMode,
  type ToyboxStats,
} from "@/components/internal/footer-toybox";
import {
  BILLING_EMAIL,
  DISCORD_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  MENDSPIRE_URL,
  NPM_URL,
  PACKAGE_VERSION,
} from "@/lib/site-config";

function MendSpireMark({ className }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="14" y1="2" x2="14" y2="17.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5C992" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <path
        d="M14 2L24.5 23.5L14 17.5L3.5 23.5L14 2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 2V17.5"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="14" cy="11.2" r="1.4" fill="#E5C992" />
    </svg>
  );
}

function DiscordMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const NAV_LINKS = [
  { label: "Components", href: "/components" },
  { label: "Icons", href: "/components/icons" },
  { label: "Docs", href: "/docs" },
  { label: "CLI", href: "/docs#cli" },
  { label: "Design System", href: "/docs#design-system" },
  { label: "Registry API", href: "/api/registry", external: true },
  { label: "llms.txt", href: "/llms.txt", external: true },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refunds" },
];

const SOCIAL_LINKS = [
  { label: "GitHub", href: GITHUB_URL, icon: GitHubMark },
  { label: "Discord", href: DISCORD_URL, icon: DiscordMark },
  { label: "LinkedIn", href: LINKEDIN_URL, icon: LinkedInMark },
  { label: "npm", href: NPM_URL, icon: Package },
];

const WORDMARK_CLASS =
  "font-wordmark text-[clamp(2.25rem,8.5vw,7rem)] font-extrabold leading-[0.98] tracking-[-0.03em] uppercase whitespace-nowrap select-none";

function MarqueeSequence({ duplicate = false }: { duplicate?: boolean }) {
  const tabIndex = duplicate ? -1 : undefined;
  return (
    <div
      aria-hidden={duplicate || undefined}
      className="flex items-center shrink-0 gap-10 sm:gap-14 pr-10 sm:pr-14"
    >
      <Link
        href="/"
        tabIndex={tabIndex}
        className={`${WORDMARK_CLASS} text-foreground transition-colors duration-300 hover:text-primary rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
      >
        FUTURE<span className="wordmark-stroke-foreground">UIKIT</span>
      </Link>
      <MendSpireMark className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 shrink-0 text-foreground/40" />
      <a
        href={MENDSPIRE_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        className={`${WORDMARK_CLASS} wordmark-stroke-foreground rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
      >
        MENDSPIRE
      </a>
      <MendSpireMark className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 shrink-0 text-primary/60" />
      <Link
        href="/"
        tabIndex={tabIndex}
        className={`${WORDMARK_CLASS} wordmark-stroke-primary rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
      >
        FUTUREUIKIT
      </Link>
      <MendSpireMark className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 shrink-0 text-foreground/40" />
      <a
        href={MENDSPIRE_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        className={`${WORDMARK_CLASS} text-foreground transition-colors duration-300 hover:text-primary rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
      >
        MEND<span className="wordmark-stroke-foreground">SPIRE</span>
      </a>
      <MendSpireMark className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 shrink-0 text-primary/60" />
    </div>
  );
}

export function SiteFooter() {
  const toyboxRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const [blastCount, setBlastCount] = useState(0);
  const [gravityMode, setGravityMode] = useState<ToyboxGravityMode>("earth");
  const [stats, setStats] = useState<ToyboxStats>({
    throws: 0,
    hits: 0,
    swaps: 0,
    stackHeight: 0,
    bestHeight: 0,
  });
  const currentYear = new Date().getFullYear();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("npx futureuikit init");
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors in restricted contexts.
    }
  };

  return (
    <footer
      className="relative z-10 mt-auto w-full border-t border-border bg-muted/20 dark:bg-card overflow-hidden flex flex-col justify-between"
    >
      {/* Subtle architectural grid matching Future UI Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground) / 0.04) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Foreground Editorial Stack — sits cleanly above the toybox stage at all widths */}
      <div className="relative z-20 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-10 sm:pb-12 lg:pb-8 space-y-8 sm:space-y-10">
        {/* 1. Monumental Moving FUTUREUIKIT × MENDSPIRE Marquee (locked to 1400px spine) */}
        <div
          className="group/marquee relative w-full overflow-hidden pointer-events-auto"
          aria-label="FutureUIKit — a product of MendSpire"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
          }}
        >
          <span className="sr-only">
            FutureUIKit by MendSpire — Component Library and Product Studio
          </span>
          <div className="flex w-max footer-marquee-track motion-reduce:animate-none">
            <MarqueeSequence />
            <MarqueeSequence duplicate />
          </div>
        </div>

        {/* 2. Tagline + Contact + Socials + CLI Pill */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 min-w-0">
            <p className="text-lg sm:text-2xl font-display font-medium tracking-tight text-foreground max-w-xl">
              Motion-first React 19 primitives, built to own.
            </p>

            <div className="pointer-events-auto flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-5 gap-y-3">
              <a
                href={`mailto:${BILLING_EMAIL}`}
                className="font-mono text-sm sm:text-base font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors break-all"
              >
                {BILLING_EMAIL}
              </a>

              <div className="flex items-center gap-1">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right compact controls: CLI copy pill + MendSpire attribution */}
          <div className="pointer-events-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy CLI init command"
              className="inline-flex h-10 w-full sm:w-auto items-center justify-between sm:justify-center gap-2.5 rounded-full border border-border bg-background px-4 font-mono text-xs text-foreground transition-colors hover:border-foreground/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Terminal className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">npx futureuikit init</span>
              </span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              )}
            </button>

            <a
              href={MENDSPIRE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-border bg-background px-4 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MendSpireMark className="h-4 w-4 text-foreground shrink-0" />
              <span>
                A product of <strong className="font-semibold text-foreground">MendSpire</strong>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
            </a>
          </div>
        </div>

        {/* 3. Inline Nav + Legal + Copyright Row */}
        <div className="pointer-events-auto flex flex-col lg:flex-row lg:items-center justify-between gap-5 pt-6 border-t border-border/60">
          <nav aria-label="Footer navigation" className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-5 gap-y-2.5">
            {NAV_LINKS.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 shrink-0">
            <p className="font-mono text-xs text-muted-foreground">
              © {currentYear}{" "}
              <a
                href={MENDSPIRE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:underline underline-offset-4"
              >
                MendSpire
              </a>
              . Future UI v{PACKAGE_VERSION}
            </p>

            {/* Mobile/tablet Back to Top button (shown when toybox bar is hidden) */}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              className="lg:hidden group inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Top</span>
              <ArrowUp className="h-3 w-3 transition-transform duration-150 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* 4. Desktop-Only Mini-Game HUD & Controls */}
        <div className="hidden lg:flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            <p className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
              <span>Throw components left or right off the edge to morph them into new ones.</span>
            </p>

            {/* Live Game Stats */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 h-8 font-mono text-xs tabular-nums">
              <span className="text-muted-foreground">Swaps</span>
              <span className="font-semibold text-primary">{stats.swaps}</span>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">Height</span>
              <span className="font-semibold text-foreground">{stats.stackHeight}px</span>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">Best</span>
              <span className="font-semibold text-foreground">{stats.bestHeight}px</span>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">Throws</span>
              <span className="font-semibold text-foreground">{stats.throws}</span>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">Hits</span>
              <span className="font-semibold text-foreground">{stats.hits}</span>
            </div>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {/* Gravity Mode Selector */}
            <div
              role="group"
              aria-label="Toybox gravity mode"
              className="inline-flex items-center rounded-full border border-border bg-background p-0.5 h-8"
            >
              {(["earth", "moon", "heavy"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={gravityMode === mode}
                  onClick={() => setGravityMode(mode)}
                  className={
                    gravityMode === mode
                      ? "h-7 px-2.5 rounded-full bg-foreground text-background font-mono text-xs capitalize transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      : "h-7 px-2.5 rounded-full text-muted-foreground hover:text-foreground font-mono text-xs capitalize transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  }
                >
                  {mode}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setBlastCount((c) => c + 1)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 font-mono text-xs font-medium text-primary transition-colors hover:bg-primary/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Blast</span>
            </button>

            <button
              type="button"
              onClick={() => setResetCount((c) => c + 1)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Re-drop</span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Top</span>
              <ArrowUp className="h-3 w-3 transition-transform duration-150 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop-Only Interactive Toybox Stage — hidden on mobile/tablet so footer renders normally */}
      <div
        ref={toyboxRef}
        className="relative z-10 hidden lg:block w-full h-[360px] xl:h-[400px] overflow-hidden border-t border-border/40 cursor-crosshair"
      >
        <FooterToybox
          containerRef={toyboxRef}
          resetSignal={resetCount}
          blastSignal={blastCount}
          gravityMode={gravityMode}
          onStatsChange={setStats}
        />
      </div>
    </footer>
  );
}
