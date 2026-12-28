/**
 * @registry-slug footer
 * @registry-name Footer
 * @registry-description A modern, interactive multi-column footer component with a runner-switchable CLI installer, balanced library navigation, social links, and back-to-top control.
 * @registry-category ui
 * @registry-type components:ui
 * @registry-dependency next/link
 * @registry-dependency lucide-react
 */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Package,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";

function DiscordMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export type FooterColor =
  | "default"
  | "blue"
  | "emerald"
  | "rose"
  | "amber"
  | "violet"
  | "indigo"
  | "sky"
  | "slate"
  | "orange";
export type FooterVariant = "default" | "solid" | "outline" | "ghost";
export type FooterTheme =
  | "default"
  | "modern"
  | "clean"
  | "futuristic"
  | "brutal"
  | "halftone";
export type FooterShape = "default" | "square" | "rounded" | "sharp";
export type FooterSpacing = "default" | "2x" | "4x" | "6x" | "8x";

type PackageRunner = "npm" | "pnpm" | "bun";

const RUNNER_COMMANDS: Record<PackageRunner, string> = {
  npm: "npx futureuikit init",
  pnpm: "pnpm dlx futureuikit init",
  bun: "bunx futureuikit init",
};

export interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
  badge?: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLinkItem[];
}

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  color?: FooterColor;
  variant?: FooterVariant;
  theme?: FooterTheme;
  shape?: FooterShape;
  spacing?: FooterSpacing;
  attribution?: React.ReactNode;
  refundHref?: string;
  brandName?: string;
  tagline?: string;
  statusLabel?: string;
  installCommand?: string;
  columns?: FooterColumn[];
  showInstallCommand?: boolean;
  showBackToTop?: boolean;
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Components",
    links: [
      { label: "All Components", href: "/components" },
      { label: "Animated Icons", href: "/components/icons", badge: "304+" },
      { label: "UI Primitives", href: "/components?category=UI" },
      { label: "Layout & Sections", href: "/components?category=Layout" },
      { label: "Forms & Inputs", href: "/components?category=Form" },
    ],
  },
  {
    title: "Documentation",
    links: [
      { label: "Overview", href: "/docs" },
      { label: "Quick Start", href: "/docs#quick-start" },
      { label: "CLI Reference", href: "/docs#cli" },
      { label: "Design System", href: "/docs#design-system" },
      { label: "Color Palettes", href: "/components?tab=colors" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Registry API", href: "/api/registry", external: true },
      { label: "Registry JSON", href: "/registry.json", external: true },
      { label: "llms.txt", href: "/llms.txt", external: true },
      { label: "llms-full.txt", href: "/llms-full.txt", external: true },
      { label: "FAQ & License", href: "/docs#faq" },
    ],
  },
];

const colorThemeMap: Record<
  FooterColor,
  {
    text: string;
    hoverText: string;
    accentBg: string;
    accentBorder: string;
    dot: string;
    hoverBorder: string;
    shimmer: string;
    activeTab: string;
  }
> = {
  default: {
    text: "text-foreground",
    hoverText: "hover:text-foreground",
    accentBg: "bg-muted/70",
    accentBorder: "border-border",
    dot: "bg-primary",
    hoverBorder: "hover:border-foreground/40",
    shimmer: "via-foreground/20",
    activeTab: "bg-foreground text-background",
  },
  blue: {
    text: "text-blue-600 dark:text-blue-400",
    hoverText: "hover:text-blue-600 dark:hover:text-blue-400",
    accentBg: "bg-blue-600/10 dark:bg-blue-500/15",
    accentBorder: "border-blue-600/30 dark:border-blue-400/30",
    dot: "bg-blue-600 dark:bg-blue-400",
    hoverBorder: "hover:border-blue-600/50 dark:hover:border-blue-400/50",
    shimmer: "via-blue-500/40",
    activeTab: "bg-blue-600 text-white",
  },
  emerald: {
    text: "text-emerald-600 dark:text-emerald-400",
    hoverText: "hover:text-emerald-600 dark:hover:text-emerald-400",
    accentBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    accentBorder: "border-emerald-500/30 dark:border-emerald-400/30",
    dot: "bg-emerald-500 dark:bg-emerald-400",
    hoverBorder: "hover:border-emerald-500/50 dark:hover:border-emerald-400/50",
    shimmer: "via-emerald-500/40",
    activeTab: "bg-emerald-600 text-white",
  },
  rose: {
    text: "text-rose-600 dark:text-rose-400",
    hoverText: "hover:text-rose-600 dark:hover:text-rose-400",
    accentBg: "bg-rose-500/10 dark:bg-rose-500/15",
    accentBorder: "border-rose-500/30 dark:border-rose-400/30",
    dot: "bg-rose-500 dark:bg-rose-400",
    hoverBorder: "hover:border-rose-500/50 dark:hover:border-rose-400/50",
    shimmer: "via-rose-500/40",
    activeTab: "bg-rose-600 text-white",
  },
  amber: {
    text: "text-amber-600 dark:text-amber-400",
    hoverText: "hover:text-amber-600 dark:hover:text-amber-400",
    accentBg: "bg-amber-500/10 dark:bg-amber-500/15",
    accentBorder: "border-amber-500/30 dark:border-amber-400/30",
    dot: "bg-amber-500 dark:bg-amber-400",
    hoverBorder: "hover:border-amber-500/50 dark:hover:border-amber-400/50",
    shimmer: "via-amber-500/40",
    activeTab: "bg-amber-500 text-zinc-950",
  },
  violet: {
    text: "text-violet-600 dark:text-violet-400",
    hoverText: "hover:text-violet-600 dark:hover:text-violet-400",
    accentBg: "bg-violet-600/10 dark:bg-violet-500/15",
    accentBorder: "border-violet-600/30 dark:border-violet-400/30",
    dot: "bg-violet-600 dark:bg-violet-400",
    hoverBorder: "hover:border-violet-600/50 dark:hover:border-violet-400/50",
    shimmer: "via-violet-500/40",
    activeTab: "bg-violet-600 text-white",
  },
  indigo: {
    text: "text-indigo-600 dark:text-indigo-400",
    hoverText: "hover:text-indigo-600 dark:hover:text-indigo-400",
    accentBg: "bg-indigo-600/10 dark:bg-indigo-500/15",
    accentBorder: "border-indigo-600/30 dark:border-indigo-400/30",
    dot: "bg-indigo-600 dark:bg-indigo-400",
    hoverBorder: "hover:border-indigo-600/50 dark:hover:border-indigo-400/50",
    shimmer: "via-indigo-500/40",
    activeTab: "bg-indigo-600 text-white",
  },
  sky: {
    text: "text-sky-600 dark:text-sky-400",
    hoverText: "hover:text-sky-600 dark:hover:text-sky-400",
    accentBg: "bg-sky-500/10 dark:bg-sky-500/15",
    accentBorder: "border-sky-500/30 dark:border-sky-400/30",
    dot: "bg-sky-500 dark:bg-sky-400",
    hoverBorder: "hover:border-sky-500/50 dark:hover:border-sky-400/50",
    shimmer: "via-sky-500/40",
    activeTab: "bg-sky-600 text-white",
  },
  slate: {
    text: "text-slate-600 dark:text-slate-400",
    hoverText: "hover:text-slate-700 dark:hover:text-slate-300",
    accentBg: "bg-slate-600/10 dark:bg-slate-400/15",
    accentBorder: "border-slate-600/30 dark:border-slate-400/30",
    dot: "bg-slate-600 dark:bg-slate-400",
    hoverBorder: "hover:border-slate-600/50 dark:hover:border-slate-400/50",
    shimmer: "via-slate-500/40",
    activeTab: "bg-slate-700 text-white",
  },
  orange: {
    text: "text-orange-600 dark:text-orange-400",
    hoverText: "hover:text-orange-600 dark:hover:text-orange-400",
    accentBg: "bg-orange-500/10 dark:bg-orange-500/15",
    accentBorder: "border-orange-500/30 dark:border-orange-400/30",
    dot: "bg-orange-500 dark:bg-orange-400",
    hoverBorder: "hover:border-orange-500/50 dark:hover:border-orange-400/50",
    shimmer: "via-orange-500/40",
    activeTab: "bg-orange-500 text-white",
  },
};

const variantMap: Record<FooterVariant, string> = {
  default: "border-t border-border bg-background",
  solid: "border-t border-border bg-card",
  outline: "border-t border-border/80 bg-transparent",
  ghost: "border-t border-border/40 bg-muted/20",
};

const themeMap: Record<FooterTheme, string> = {
  default: "",
  modern: "backdrop-blur-xl bg-background/80",
  clean: "bg-background",
  futuristic: "bg-background/90 backdrop-blur-md border-t-primary/30",
  brutal: "border-t-4 border-foreground rounded-none",
  halftone:
    "bg-[radial-gradient(hsl(var(--foreground)/0.06)_1px,transparent_1px)] [background-size:12px_12px]",
};

const getShapeClass = (shape: FooterShape) => {
  switch (shape) {
    case "square":
      return "rounded-none";
    case "sharp":
      return "rounded-t-md";
    case "rounded":
      return "rounded-t-2xl";
    case "default":
      return "rounded-none";
  }
};

const getSpacingClass = (spacing: FooterSpacing) => {
  switch (spacing) {
    case "2x":
      return "py-8 gap-8";
    case "4x":
      return "py-10 gap-10";
    case "6x":
      return "py-14 gap-12";
    case "8x":
      return "py-20 gap-14";
    default:
      return "py-12 gap-10";
  }
};

export const Footer = React.memo(
  React.forwardRef<HTMLElement, FooterProps>(
    (
      {
        className,
        color = "default",
        variant = "default",
        theme = "default",
        shape = "default",
        spacing = "default",
        attribution,
        refundHref,
        brandName = "FUTURE_UI",
        tagline = "Motion-first React 19 & Tailwind CSS 4 components. Source-owned via CLI with zero runtime overhead.",
        statusLabel = "Registry Online · MIT",
        installCommand,
        columns = DEFAULT_COLUMNS,
        showInstallCommand = true,
        showBackToTop = true,
        ...props
      },
      ref
    ) => {
      const [runner, setRunner] = useState<PackageRunner>("npm");
      const [copied, setCopied] = useState(false);

      const activeTheme = colorThemeMap[color];
      const shapeClass = getShapeClass(shape);
      const spacingClass = getSpacingClass(spacing);
      const activeCommand = installCommand ?? RUNNER_COMMANDS[runner];

      const handleCopyInstall = async () => {
        try {
          await navigator.clipboard.writeText(activeCommand);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          // Ignore clipboard errors in restricted contexts.
        }
      };

      const handleScrollTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      };

      const socialButtons = [
        {
          label: "GitHub",
          href: "https://github.com/Aryan3522/future-ui",
          icon: GitHubMark,
        },
        {
          label: "Discord",
          href: "https://discord.gg/ExeYKeQNNn",
          icon: DiscordMark,
        },
        {
          label: "LinkedIn",
          href: "https://www.linkedin.com/in/aryan-hooda-code/",
          icon: LinkedInMark,
        },
        {
          label: "npm",
          href: "https://www.npmjs.com/package/futureuikit",
          icon: Package,
        },
      ];

      return (
        <footer
          ref={ref}
          className={cn(
            "w-full relative z-10 mt-auto overflow-hidden transition-colors duration-200 @container",
            variantMap[variant],
            themeMap[theme],
            shapeClass,
            className
          )}
          {...props}
        >
          {/* Top hairline accent shimmer + subtle atmospheric wash */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent",
              activeTheme.shimmer
            )}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-48 rounded-full bg-primary/[0.04] blur-3xl"
          />

          <div
            className={cn(
              "relative w-full px-4 sm:px-6 lg:px-8 flex flex-col",
              spacingClass
            )}
          >
            {/* Main Band: Interactive Brand & CLI Surface on Left, Balanced 3-Column Directory on Right */}
            <div className="flex flex-col @5xl:flex-row @5xl:items-stretch justify-between gap-10 @5xl:gap-14">
              {/* Brand, Status, Runner-Switchable CLI Widget & Social Icon Rail */}
              <div className="w-full @5xl:w-[390px] shrink-0 rounded-2xl border border-border/70 bg-muted/20 p-5 sm:p-6 grid grid-cols-1 @2xl:grid-cols-2 @5xl:grid-cols-1 gap-6 items-start">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href="/"
                      className={cn(
                        "font-display text-xl font-bold tracking-tighter transition-colors duration-150",
                        activeTheme.text
                      )}
                    >
                      {brandName}
                    </Link>
                    <span
                      className={cn(
                        "inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-[11px] font-mono-label tracking-wider text-muted-foreground",
                        activeTheme.accentBg,
                        activeTheme.accentBorder
                      )}
                    >
                      <span
                        className={cn(
                          "w-1.5 h-1.5 rounded-full animate-pulse shrink-0",
                          activeTheme.dot
                        )}
                        aria-hidden="true"
                      />
                      <span>{statusLabel}</span>
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                    {tagline}
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  {showInstallCommand && (
                    <div className="rounded-xl border border-border/80 bg-background/60 p-1.5 space-y-1.5">
                      {!installCommand && (
                        <div
                          role="tablist"
                          aria-label="Package manager"
                          className="flex items-center justify-between gap-1 px-1"
                        >
                          <span className="font-mono-label text-[10px] uppercase tracking-widest text-muted-foreground px-1.5">
                            CLI Quickstart
                          </span>
                          <div className="flex items-center gap-1">
                            {(["npm", "pnpm", "bun"] as const).map((pm) => {
                              const active = runner === pm;
                              return (
                                <button
                                  key={pm}
                                  type="button"
                                  role="tab"
                                  aria-selected={active}
                                  onClick={() => setRunner(pm)}
                                  className={cn(
                                    "px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors duration-150 active:scale-[0.97]",
                                    active
                                      ? activeTheme.activeTab
                                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                                  )}
                                >
                                  {pm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleCopyInstall}
                        aria-label={`Copy CLI command: ${activeCommand}`}
                        className={cn(
                          "group w-full min-h-11 inline-flex items-center justify-between gap-3 px-3.5 rounded-lg border border-border/70 bg-background text-left transition-colors duration-150 active:scale-[0.99]",
                          activeTheme.hoverBorder,
                          "hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        )}
                      >
                        <span className="inline-flex items-center gap-2.5 font-mono text-xs text-foreground truncate">
                          <Terminal
                            className={cn("w-4 h-4 shrink-0", activeTheme.text)}
                          />
                          <span className="truncate">{activeCommand}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors shrink-0">
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">
                                Copied
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  )}

                  {/* Social Icon Links (GitHub, Discord, LinkedIn, npm — icon-only here) */}
                  <div className="flex flex-wrap items-center gap-2">
                    {socialButtons.map((social) => {
                      const Icon = social.icon;
                      return (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.label}
                          title={social.label}
                          className={cn(
                            "inline-flex items-center justify-center w-11 h-11 rounded-xl border border-border/70 bg-background/70 text-muted-foreground transition-colors duration-150 active:scale-[0.96]",
                            activeTheme.hoverText,
                            activeTheme.hoverBorder,
                            "hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          )}
                        >
                          <Icon className="w-4 h-4" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Balanced 3-Column Navigation Directory */}
              <nav
                aria-label="Footer navigation"
                className="flex-1 w-full @5xl:max-w-3xl @5xl:py-2 grid grid-cols-2 @xl:grid-cols-3 gap-8 @3xl:gap-10"
              >
                {columns.map((col) => (
                  <div key={col.title} className="space-y-3.5 min-w-0">
                    <h3 className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-semibold pb-2 border-b border-border/50">
                      {col.title}
                    </h3>
                    <ul className="space-y-1 list-none p-0 m-0">
                      {col.links.map((item) => {
                        const content = (
                          <>
                            <span
                              aria-hidden="true"
                              className={cn(
                                "w-1 h-1 rounded-full opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shrink-0",
                                activeTheme.dot
                              )}
                            />
                            <span className="transition-transform duration-150 ease-out group-hover:translate-x-0.5">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span
                                className={cn(
                                  "font-mono text-[10px] px-1.5 py-0.5 rounded-md border shrink-0",
                                  activeTheme.accentBg,
                                  activeTheme.accentBorder,
                                  activeTheme.text
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                            {item.external && (
                              <ArrowUpRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-150 shrink-0" />
                            )}
                          </>
                        );

                        const linkClass = cn(
                          "group flex items-center gap-2 min-h-9 py-1 text-sm text-muted-foreground transition-colors duration-150",
                          activeTheme.hoverText
                        );

                        return (
                          <li key={`${col.title}-${item.label}`}>
                            {item.external ? (
                              <a
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={linkClass}
                              >
                                {content}
                              </a>
                            ) : (
                              <Link href={item.href} className={linkClass}>
                                {content}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>

            {/* Bottom Utility & Legal Bar */}
            <div className="pt-6 border-t border-border/60 flex flex-col @3xl:flex-row justify-between items-start @3xl:items-center gap-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-mono text-xs text-muted-foreground/80">
                  © {new Date().getFullYear()} FUTURE UI.
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline text-border"
                >
                  ·
                </span>
                <span className="font-mono text-xs text-muted-foreground/60">
                  {attribution ?? "React 19 · Next.js · Tailwind CSS 4"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <Link
                  className={cn(
                    "font-mono text-xs text-muted-foreground transition-colors duration-150 min-h-11 inline-flex items-center",
                    activeTheme.hoverText
                  )}
                  href="/privacy"
                >
                  Privacy
                </Link>
                <Link
                  className={cn(
                    "font-mono text-xs text-muted-foreground transition-colors duration-150 min-h-11 inline-flex items-center",
                    activeTheme.hoverText
                  )}
                  href="/terms"
                >
                  Terms
                </Link>

                {refundHref && (
                  <Link href={refundHref} className={cn(
                    "font-mono text-xs text-muted-foreground transition-colors min-h-11 inline-flex items-center",
                    activeTheme.hoverText
                  )}>
                    Cancellation &amp; refunds
                  </Link>
                )}

                {showBackToTop && (
                  <button
                    type="button"
                    onClick={handleScrollTop}
                    aria-label="Scroll back to top"
                    className={cn(
                      "group inline-flex items-center gap-2 min-h-11 px-4 rounded-full border border-border/70 bg-muted/30 font-mono text-xs text-muted-foreground transition-colors duration-150 active:scale-[0.97]",
                      activeTheme.hoverText,
                      activeTheme.hoverBorder,
                      "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    )}
                  >
                    <span>Top</span>
                    <ArrowUp className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-y-0.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </footer>
      );
    }
  )
);

Footer.displayName = "Footer";
