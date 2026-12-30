"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  Copy,
  Crown,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from "lucide-react";
import { componentsList } from "@/data/component-library-data";
import { cn } from "@/lib/utils";
import { ComponentRenderer } from "@/registry/ComponentRenderer";
import { CodeBlock } from "@/components/shared/codeBlock";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { CopyPageMenu } from "@/components/internal/copy-page-menu";
import { ComponentExamples } from "@/components/internal/component-examples";
import { PreviewModeProvider } from "@/route-components/preview-engine/preview-context";
import { getSourceErrorMessage } from "@/components/checkout/source-actions";
import { formatINR, formatUSD } from "@/components/checkout/format";
import { InlinePremiumCode, type PremiumSourceFile } from "@/components/internal/inline-premium-code";
import type { ComponentPropsSpec } from "@/lib/component-props";
import { isPremiumSlug } from "@/lib/site-config";

const COLOR_DOT_CLASSES: Record<string, string> = {
  default: "bg-foreground border border-border",
  blue: "bg-blue-600",
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
  amber: "bg-amber-500",
  violet: "bg-violet-600",
  indigo: "bg-indigo-600",
  sky: "bg-sky-500",
  slate: "bg-slate-600",
  orange: "bg-orange-500",
};

type PackageManager = "npm" | "pnpm" | "bun";

const HighlightText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code
            key={index}
            className="font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded-md text-[12px] font-medium mx-0.5 whitespace-nowrap"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
};

export interface PremiumPricingSummary {
  singleInr: number;
  singleUsd: number;
  yearlyInr: number;
  yearlyUsd: number;
}

interface ComponentDetailProps {
  slug: string;
  type?: string;
  id?: string;
  initialSourceCode?: string;
  dependencies?: string[];
  targetPath?: string;
  propsSpec?: ComponentPropsSpec;
  isPremium?: boolean;
  hasOwnedAccess?: boolean;
  purchasesPaused?: boolean;
  premiumPricing?: PremiumPricingSummary;
}

export default function ComponentDetail({
  type,
  slug,
  id,
  initialSourceCode = "",
  dependencies = [],
  targetPath,
  propsSpec,
  isPremium,
  hasOwnedAccess = false,
  purchasesPaused = false,
  premiumPricing,
}: ComponentDetailProps) {
  const premium = isPremium ?? isPremiumSlug(slug);
  const hasPublicCode = !premium && slug !== "icons";
  const canViewDetails = !premium || hasOwnedAccess;
  const showCodeTab = hasPublicCode || (premium && hasOwnedAccess);

  const [requestedTab, setPreviewTab] = useState<"preview" | "code">("preview");
  const previewTab = showCodeTab ? requestedTab : "preview";
  const [installTab, setInstallTab] = useState<"cli" | "manual">("cli");
  const [pm, setPm] = useState<PackageManager>("npm");
  const [previewKey, setPreviewKey] = useState(0);
  const [playgroundKey, setPlaygroundKey] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Owned Pro source state (loaded only on explicit Code tab click, cached in memory
  // so toggling Preview ↔ Code never re-fetches or logs duplicate view events).
  const proReqRef = useRef<AbortController | null>(null);
  const [proFiles, setProFiles] = useState<PremiumSourceFile[] | null>(null);
  const [proBusy, setProBusy] = useState<"view" | "download" | null>(null);
  const [proNotice, setProNotice] = useState("");
  const delivered = useRef<Blob | null>(null);
  const savePackage = (blob: Blob) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = slug + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  };

  useEffect(() => {
    const openSource = () => {
      if (showCodeTab && window.location.hash === "#source-code") {
        setPreviewTab("code");
        document.getElementById("preview")?.scrollIntoView();
      }
    };
    const frame = requestAnimationFrame(openSource);
    window.addEventListener("hashchange", openSource);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openSource);
      proReqRef.current?.abort();
      proReqRef.current = null;
    };
  }, [slug, showCodeTab]);

  const loadProSource = async (download: boolean, tokenOverride?: string) => {
    if (delivered.current) {
      if (download) savePackage(delivered.current);
      return;
    }
    const bearer = tokenOverride?.trim() ?? "";
    if (!premium || (!hasOwnedAccess && !bearer) || proReqRef.current) return;
    const url = `/api/premium/${encodeURIComponent(slug)}`;
    const controller = new AbortController();
    proReqRef.current = controller;
    setProBusy(download ? "download" : "view");
    setProNotice("");

    try {
      const headers: Record<string, string> = {"X-Future-UI-Claim":"source"};
      if (bearer) {
        headers.Authorization = `Bearer ${bearer}`;
      }
      const response = await fetch(url + (download ? "?download=1" : ""), {
        cache: "no-store",
        headers,
        signal: controller.signal,
      });
      if (!response.ok) {
        const message = await getSourceErrorMessage(response);
        if (!controller.signal.aborted) {
          setProNotice(message);
          toast.error("Source access failed", { description: message });
        }
        return;
      }
      const eventId = response.headers.get("X-Source-Event");
      if (!eventId) {
        if (!controller.signal.aborted) {
          const message = "Source delivery could not be verified. Please retry or contact support.";
          setProNotice(message);
          toast.error("Delivery unverified", { description: message });
        }
        return;
      }
      const blob = await response.blob();
      const data = JSON.parse(await blob.text()) as { files: PremiumSourceFile[] };
      if (controller.signal.aborted) return;
      if (!data.files?.length) {
        const message = "This component package returned no files. Please contact support.";
        setProNotice(message);
        toast.error("Package empty", { description: message });
        return;
      }
      delivered.current = blob;
      setProFiles(data.files);
      if (download) savePackage(blob);
      const isSingle = response.headers.get("X-Token-Scope") === "single";
      setProNotice(isSingle
        ? "Used (0 left). Save the JSON now. Leaving or refreshing this page clears this copy."
        : "Yearly access · Download JSON to keep a local copy.");
      if (download) {
        toast.success("Source download started", { description: `${slug}.json` });
      } else if (isSingle) {
        toast.warning("Single-use access consumed", {
          description: "Save the JSON now before leaving or refreshing this page.",
        });
      } else {
        toast.success("Source code loaded", { description: "Account access active." });
      }
      if (!bearer) {
        void fetch(url, {
          method: "PATCH",
          headers: { "X-Source-Event": eventId },
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      if (!controller.signal.aborted) {
        const message = "Network error while loading source. Check your connection and retry.";
        setProNotice(message);
        toast.error("Network error", { description: message });
      }
    } finally {
      if (proReqRef.current === controller) {
        proReqRef.current = null;
        setProBusy(null);
      }
    }
  };

  const handleOpenCodeTab = () => {
    setPreviewTab("code");

  };

  // Source code resolved on server or fetched lazily for public components
  const [reusableCode, setReusableCode] = useState(initialSourceCode);
  useEffect(() => {
    if (initialSourceCode || !hasPublicCode) return;
    let cancelled = false;
    fetch(`/api/registry/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.files?.[0]?.content) {
          setReusableCode(data.files[0].content);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug, initialSourceCode, hasPublicCode]);

  // Alphabetical prev / next sibling components (mirrors sidebar browsing order)
  const { prevComponent, nextComponent } = useMemo(() => {
    const sorted = [...componentsList].sort((a, b) => a.title.localeCompare(b.title));
    const idx = sorted.findIndex((item) => item.slug === slug);
    return {
      prevComponent: idx > 0 ? sorted[idx - 1] : null,
      nextComponent: idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null,
    };
  }, [slug]);

  const component = componentsList.find((item) => {
    if (item.slug !== slug) return false;
    if (id && item.id !== Number(id)) return false;
    if (type && item.type.toLowerCase() !== type.toLowerCase()) return false;
    return true;
  });

  if (!component) notFound();

  const cliCommands: Record<PackageManager, string> =
    slug === "icons"
      ? {
          npm: "npm install futureuikit",
          pnpm: "pnpm add futureuikit",
          bun: "bun add futureuikit",
        }
      : {
          npm: `npx futureuikit add ${slug}`,
          pnpm: `pnpm dlx futureuikit add ${slug}`,
          bun: `bunx futureuikit add ${slug}`,
        };

  const depsCommands: Record<PackageManager, string> = {
    npm: `npm install ${dependencies.join(" ")}`,
    pnpm: `pnpm add ${dependencies.join(" ")}`,
    bun: `bun add ${dependencies.join(" ")}`,
  };

  const importTarget = targetPath
    ? `@/${targetPath.replace(/\.(tsx|ts|jsx|js)$/, "")}`
    : `@/components/ui/${slug}`;
  const exportSymbol = propsSpec?.exportName || component.title.replace(/[^a-zA-Z]/g, "");
  const importCommand =
    slug === "icons"
      ? `import { GithubIcon } from "futureuikit/icons"`
      : `import { ${exportSymbol} } from "${importTarget}"`;

  const exampleSnippet = component.codes?.next || `<${exportSymbol} />`;

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast.error("Could not copy", { description: "Check clipboard permissions." });
    }
  };

  const [tokenNotice, setTokenNotice] = useState("");
  const proCommand = (token: string) => `${cliCommands[pm]} --token ${token}`;
  const copyAccessToken = async (includeCommand: boolean) => {
    setTokenNotice("");
    try {
      const res = await fetch(`/api/tokens?slug=${encodeURIComponent(slug)}`, {
        cache: "no-store", headers: {"X-Future-UI-Reveal":"token"},
      });
      if (!res.ok) {
        setTokenNotice(await getSourceErrorMessage(res));
        return;
      }
      const data = (await res.json()) as {
        token: { token: string; scope: "single" | "yearly"; status: string } | null;
      };
      if (data.token && data.token.status !== "active") {
        const msg = data.token.status === "used" ? "Used (0 left)" : "Token " + data.token.status;
        setTokenNotice(msg);
        toast.error("Token unavailable", { description: msg });
        return;
      }
      if (!data.token?.token) {
        const msg = "No token found for this component. Open Dashboard → Tokens to check your account.";
        setTokenNotice(msg);
        toast.error("No token found", { description: msg });
        return;
      }
      await navigator.clipboard.writeText(includeCommand ? proCommand(data.token.token) : data.token.token);
      setCopiedId(includeCommand ? "pro-cli-install" : "cli-token");
      if (includeCommand) {
        setTokenNotice("Full command copied with your private token. Keep it out of shared terminal history.");
        toast.success("CLI command copied", {
          description: "Includes your private token — keep it out of shared history.",
        });
      } else if (data.token.scope === "yearly") {
        setTokenNotice("Account token copied (valid for all active premium components). Keep it private.");
        toast.success("Account token copied", {
          description: "Valid for all active premium components. Keep it private.",
        });
      } else {
        setTokenNotice("Unique 1-time download token copied. Do not commit or share it.");
        toast.success("Token copied", {
          description: "Single-use download token — do not share it.",
        });
      }
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      const msg = "Could not copy token. Verify your session and try again.";
      setTokenNotice(msg);
      toast.error("Token copy failed", { description: msg });
    }
  };


  const hasNotes = component.details?.length > 0 || component.usage?.length > 0;

  const propRows = propsSpec
    ? [
        { prop: "variant", desc: "Visual style variant", values: propsSpec.variants },
        { prop: "theme", desc: "Surface / material preset", values: propsSpec.themes },
        { prop: "shape", desc: "Border radius style", values: propsSpec.shapes },
        { prop: "spacing", desc: "Internal padding & rhythm", values: propsSpec.spacings },
        { prop: "size", desc: "Component scale", values: propsSpec.sizes },
      ].filter((row) => row.values.length > 0)
    : [];

  return (
    <div className="w-full relative min-w-0 pb-16">
      {slug === "scroll-progress" && <ScrollProgress />}

      {/* Main Content Column (full width beside left sidebar) */}
      <article className="min-w-0 w-full space-y-12">
          {/* ── 1. HEADER: Title + Copy Page dropdown + Prev/Next arrows + Description ── */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-label text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    {component.type}
                  </span>
                  {premium && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      <Crown size={10} /> Pro
                    </span>
                  )}
                  {component.isNew && (
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      New
                    </span>
                  )}
                </div>
                <h1 className="font-display text-3xl sm:text-[2.5rem] font-semibold tracking-[-0.03em] text-foreground leading-[1.06]">
                  {component.title}
                </h1>
              </div>

              {/* Right Utility Cluster: Copy Page dropdown + Prev/Next component arrows */}
              <div className="flex items-center gap-2 shrink-0 pt-1">
                {canViewDetails && <CopyPageMenu
                  slug={slug}
                  title={component.title}
                  description={component.description}
                  cliCommand={cliCommands.npm}
                  importCommand={importCommand}
                  usageExample={exampleSnippet}
                  isPremium={premium}
                />}

                <div className="inline-flex items-center gap-1">
                  {prevComponent ? (
                    <Link
                      href={`/components/${prevComponent.slug}`}
                      aria-label={`Previous component: ${prevComponent.title}`}
                      title={`Previous: ${prevComponent.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground/40"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </span>
                  )}
                  {nextComponent ? (
                    <Link
                      href={`/components/${nextComponent.slug}`}
                      aria-label={`Next component: ${nextComponent.title}`}
                      title={`Next: ${nextComponent.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground/40"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="text-[15px] sm:text-base text-foreground/75 leading-[1.65] max-w-3xl">
              {component.description}
            </p>

            {dependencies.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mr-1">
                  Deps:
                </span>
                {dependencies.map((dep) => (
                  <code
                    key={dep}
                    className="rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {dep}
                  </code>
                ))}
              </div>
            )}

            {/* ── Top Availability & Pricing Bar (Premium components only) ── */}
            {premium && (
              <div
                className={cn(
                  "rounded-xl border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
                  hasOwnedAccess
                    ? "border-emerald-500/35 bg-emerald-500/[0.06]"
                    : purchasesPaused
                    ? "border-amber-500/35 bg-amber-500/[0.06]"
                    : "border-border bg-card"
                )}
              >
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 min-w-0">
                  {/* Availability Status */}
                  <div className="space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      Availability
                    </span>
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2 w-2 rounded-full shrink-0",
                          hasOwnedAccess
                            ? "bg-emerald-500"
                            : purchasesPaused
                            ? "bg-amber-500"
                            : "bg-primary"
                        )}
                      />
                      <span>
                        {hasOwnedAccess
                          ? "Owned · Active access"
                          : purchasesPaused
                          ? "Temporarily paused"
                          : "Available now"}
                      </span>
                    </div>
                  </div>

                  {/* Single Component Price */}
                  {!hasOwnedAccess && premiumPricing && premiumPricing.singleInr > 0 && (
                    <div className="space-y-1 sm:border-l sm:border-border/60 sm:pl-6">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        Single · One-time
                      </span>
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="font-display text-lg font-semibold text-foreground leading-none">
                          {formatINR(premiumPricing.singleInr)}
                        </span>
                        {premiumPricing.singleUsd > 0 && (
                          <span className="font-mono text-xs text-muted-foreground">
                            / {formatUSD(premiumPricing.singleUsd)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Yearly All-Access Pass Price */}
                  {!hasOwnedAccess && premiumPricing && premiumPricing.yearlyInr > 0 && (
                    <div className="space-y-1 sm:border-l sm:border-border/60 sm:pl-6">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        Yearly Pass · All Pro
                      </span>
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="font-display text-lg font-semibold text-foreground leading-none">
                          {formatINR(premiumPricing.yearlyInr)}
                        </span>
                        {premiumPricing.yearlyUsd > 0 && (
                          <span className="font-mono text-xs text-muted-foreground">
                            / {formatUSD(premiumPricing.yearlyUsd)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Action */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {hasOwnedAccess ? (
                    <button
                      type="button"
                      onClick={() => {
                        handleOpenCodeTab();
                        document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Open Source Code</span>
                    </button>
                  ) : (
                    <Link
                      href={`/checkout/${slug}`}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 whitespace-nowrap"
                    >
                      <Crown className="h-3.5 w-3.5" />
                      <span>{purchasesPaused ? "Check access" : "Get access"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </header>

          {/* ── 2. HERO PREVIEW & CODE WINDOW (Full-width standard stage) ── */}
          <section id="preview" className="scroll-mt-24 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-4 border-b border-border/60">
              <div
                className="flex items-center gap-6"
                role="tablist"
                aria-label="Component view"
                onKeyDown={(e) => {
                  if (!showCodeTab) return;
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    if (previewTab === "preview") {
                      handleOpenCodeTab();
                    } else {
                      setPreviewTab("preview");
                    }
                    const next = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                    const targetBtn = previewTab === "preview" ? next[1] : next[0];
                    targetBtn?.focus();
                  }
                }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === "preview"}
                  onClick={() => setPreviewTab("preview")}
                  className={cn(
                    "relative pb-2.5 text-sm font-medium transition-colors cursor-pointer",
                    previewTab === "preview"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Preview
                  {previewTab === "preview" && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />
                  )}
                </button>
                {showCodeTab && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewTab === "code"}
                    onClick={handleOpenCodeTab}
                    className={cn(
                      "relative pb-2.5 text-sm font-medium transition-colors cursor-pointer",
                      previewTab === "code"
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Code
                    {previewTab === "code" && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />
                    )}
                  </button>
                )}
              </div>

              {previewTab === "preview" ? (
                <button
                  type="button"
                  onClick={() => setPreviewKey((k) => k + 1)}
                  title="Restart preview"
                  aria-label="Restart preview"
                  className="mb-1.5 inline-flex h-7 items-center gap-1.5 rounded-md border border-border/70 bg-background px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              ) : hasPublicCode ? (
                <button
                  type="button"
                  onClick={() => copyText(reusableCode, "hero-code")}
                  className="mb-1.5 inline-flex h-7 items-center gap-1.5 rounded-md border border-border/70 bg-background px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground cursor-pointer"
                >
                  {copiedId === "hero-code" ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              ) : null}
            </div>

            {previewTab === "preview" ? (
              <div className="w-full min-h-[380px] rounded-xl border border-border bg-card overflow-hidden">
                <PreviewModeProvider mode="showcase">
                  <ComponentRenderer key={`top-${previewKey}`} slug={slug} />
                </PreviewModeProvider>
              </div>
            ) : premium ? (
              <div className="w-full min-h-[380px] max-h-[600px] rounded-xl border border-border bg-card overflow-auto">
                <InlinePremiumCode
                  slug={slug}
                  title={component.title}
                  files={proFiles}
                  busy={proBusy}
                  notice={proNotice}
                  hasOwnedAccess={hasOwnedAccess}
                  onRetry={() => void loadProSource(false)}
                  onDownload={() => void loadProSource(true)}
                  onSubmitToken={(token) => void loadProSource(false, token)}
                />
              </div>
            ) : (
              <div className="w-full min-h-[380px] max-h-[600px] rounded-xl border border-border bg-card overflow-auto">
                <CodeBlock
                  language="tsx"
                  filename={targetPath || `components/ui/${slug}.tsx`}
                  code={reusableCode || "// Source code loading…"}
                  className="w-full border-none rounded-none bg-transparent dark:bg-transparent shadow-none"
                />
              </div>
            )}
          </section>

          {/* ── 4B. LIVE EXAMPLES (1-2 distinct previews per component) ── */}
          <ComponentExamples slug={slug} />

          {/* ── 7. CUSTOM INTERACTIVE PLAYGROUND (End of page, user-controlled) ── */}
          <section id="playground" className="scroll-mt-24 space-y-5 pt-8 border-t border-border/60">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground flex items-center gap-2.5">
                  <SlidersHorizontal className="h-5 w-5 text-primary" />
                  <span>Custom Preview Playground</span>
                </h2>
                <p className="text-sm text-foreground/70 leading-relaxed">
                  Customize {component.title} freely below—changes only affect this sandbox and leave the default preview and examples above untouched.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlaygroundKey((k) => k + 1)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/40 cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset styles</span>
              </button>
            </div>

            <div className="w-full rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-muted/30 px-5 py-3">
                <div className="flex items-center gap-2 font-mono text-xs text-foreground">
                  <span className="h-2 w-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                  <span>{component.title} — Custom Preview</span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Interactive controls
                </span>
              </div>

              <PreviewModeProvider mode="playground">
                <ComponentRenderer key={`play-${playgroundKey}`} slug={slug} />
              </PreviewModeProvider>
            </div>
          </section>

          {/* ── 6. FEATURES & IMPLEMENTATION NOTES ── */}
          {hasNotes && (
            <section id="notes" className="scroll-mt-24 space-y-5 pt-8 border-t border-border/60">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
                Notes &amp; Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {component.details?.length > 0 && (
                  <div className="rounded-xl border border-border/80 bg-card/70 p-6 space-y-4">
                    <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] font-medium text-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <span>Key features</span>
                    </h3>
                    <ul className="space-y-3">
                      {component.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-foreground/75 leading-[1.6]">
                          <span aria-hidden="true" className="mt-2.5 h-1 w-1 rounded-full bg-primary shrink-0" />
                          <span><HighlightText text={detail} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {component.usage?.length > 0 && (
                  <div className="rounded-xl border border-border/80 bg-card/70 p-6 space-y-4">
                    <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] font-medium text-foreground">
                      <Box className="h-3.5 w-3.5 text-primary" />
                      <span>Implementation notes</span>
                    </h3>
                    <ul className="space-y-3">
                      {component.usage.map((note, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-foreground/75 leading-[1.6]">
                          <span aria-hidden="true" className="mt-2.5 h-1 w-1 rounded-full bg-primary shrink-0" />
                          <span><HighlightText text={note} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ── 3. INSTALLATION (Free components, or CLI installer for owned Pro) ── */}
          {(!premium || hasOwnedAccess) && (
          <section id="installation" className="scroll-mt-24 space-y-4 pt-6 border-t border-border/60">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Installation
            </h2>

            {premium ? (
              hasOwnedAccess ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        <Check size={14} />
                        <span>Active access verified</span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        You own access to <strong className="font-medium text-foreground">{component.title}</strong>. View or download the source right here—no need to leave this page.
                      </p>
                    </div>
                    <Link
                      href="/dashboard"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-muted/60 transition-colors shrink-0"
                    >
                      <span>Open Library</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <p className="text-xs">For individual purchases, viewing uses your one delivery. Save the JSON before leaving. Account tokens are reusable.</p>
                  <button type="button" disabled={!!proBusy} className="underline underline-offset-4" onClick={() => {
                    handleOpenCodeTab();
                    document.getElementById("preview")?.scrollIntoView();
                    void loadProSource(false);
                  }}>{proBusy ? "Loading…" : "View Source"}</button>

                  <div className="pt-3 border-t border-emerald-500/20 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
                        Install via CLI (private futureui-pro release)
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyAccessToken(false)}
                        className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 font-mono text-[11px] text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
                      >
                        {copiedId === "cli-token" ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            <span>Token copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy access token</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="rounded-lg border border-border bg-card overflow-hidden">
                      <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-muted/25 px-3 py-1.5">
                        <div className="flex items-center gap-1.5">
                          <Terminal className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                          {(["npm", "pnpm", "bun"] as const).map((runner) => (
                            <button
                              key={runner}
                              type="button"
                              onClick={() => setPm(runner)}
                              className={cn(
                                "rounded-md px-2 py-0.5 font-mono text-[11px] transition-colors cursor-pointer",
                                pm === runner
                                  ? "bg-background border border-border text-foreground font-medium"
                                  : "border border-transparent text-muted-foreground hover:text-foreground"
                              )}
                            >
                              {runner}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => void copyAccessToken(true)}
                          aria-label="Copy full install command with private token"
                          title="Copy command with token"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground cursor-pointer"
                        >
                          {copiedId === "pro-cli-install" ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="px-3.5 py-3 font-mono text-xs text-foreground overflow-x-auto select-text">
                        <code className="whitespace-nowrap">{proCommand("fui_••••••••••••")}</code>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Copy includes your full private token. Running the command uses one delivery for a single purchase. Yearly tokens are reusable.{" "}
                      <Link href="/dashboard?section=tokens" className="underline underline-offset-4 hover:text-foreground">Manage tokens</Link>
                      <span role="status">{tokenNotice ? ` · ${tokenNotice}` : ""}</span>
                    </p>
                  </div>
                </div>
              ) : null
            ) : (
              <div className="space-y-4">
                <div
                  className="flex items-center gap-6 border-b border-border/60"
                  role="tablist"
                  aria-label="Installation method"
                  onKeyDown={(e) => {
                    if (!hasPublicCode) return;
                    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      const nextTab = installTab === "cli" ? "manual" : "cli";
                      setInstallTab(nextTab);
                      const btns = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                      (nextTab === "manual" ? btns[1] : btns[0])?.focus();
                    }
                  }}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={installTab === "cli"}
                    onClick={() => setInstallTab("cli")}
                    className={cn(
                      "relative pb-2 text-sm font-medium transition-colors cursor-pointer",
                      installTab === "cli"
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    CLI
                    {installTab === "cli" && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />
                    )}
                  </button>
                  {hasPublicCode && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={installTab === "manual"}
                      onClick={() => setInstallTab("manual")}
                      className={cn(
                        "relative pb-2 text-sm font-medium transition-colors cursor-pointer",
                        installTab === "manual"
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Manual
                      {installTab === "manual" && (
                        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />
                      )}
                    </button>
                  )}
                </div>

                {installTab === "cli" ? (
                  <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-muted/25 px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <Terminal className="h-3.5 w-3.5 text-muted-foreground mr-1" />
                        {(["npm", "pnpm", "bun"] as const).map((runner) => (
                          <button
                            key={runner}
                            type="button"
                            onClick={() => setPm(runner)}
                            className={cn(
                              "rounded-md px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer",
                              pm === runner
                                ? "bg-background border border-border text-foreground font-medium"
                                : "border border-transparent text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {runner}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(cliCommands[pm], "cli-install")}
                        aria-label="Copy install command"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground cursor-pointer"
                      >
                        {copiedId === "cli-install" ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="px-4 py-3.5 font-mono text-sm text-foreground overflow-x-auto select-text">
                      <code className="whitespace-nowrap">{cliCommands[pm]}</code>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dependencies.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          1. Install required dependencies:
                        </p>
                        <div className="rounded-xl border border-border bg-card flex items-center justify-between gap-3 px-4 py-3 font-mono text-sm overflow-x-auto">
                          <code className="whitespace-nowrap text-foreground select-text">
                            {depsCommands[pm]}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyText(depsCommands[pm], "manual-deps")}
                            aria-label="Copy dependency install command"
                            className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                          >
                            {copiedId === "manual-deps" ? (
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {dependencies.length > 0 ? "2. " : ""}Copy the component source into{" "}
                        <code className="font-mono text-xs text-foreground">
                          {targetPath || `components/ui/${slug}.tsx`}
                        </code>
                        :
                      </p>
                      <CodeBlock
                        language="tsx"
                        filename={targetPath || `components/ui/${slug}.tsx`}
                        code={reusableCode || "// Loading source…"}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
          )}

          {/* ── 4. USAGE (Import + Example) ── */}
          {canViewDetails && <section id="usage" className="scroll-mt-24 space-y-4 pt-6 border-t border-border/60">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Usage
            </h2>
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-card flex items-center justify-between gap-3 px-4 py-3 font-mono text-sm overflow-x-auto">
                <code className="whitespace-nowrap text-foreground select-text">
                  {importCommand}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(importCommand, "usage-import")}
                  aria-label="Copy import statement"
                  className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  {copiedId === "usage-import" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <CodeBlock
                language="tsx"
                filename="Example"
                code={exampleSnippet}
              />
            </div>
          </section>}

          {/* ── 5. PROPS & NAMED KEYS TABLE ── */}
          {propsSpec && (
            <section id="props" className="scroll-mt-24 space-y-4 pt-6 border-t border-border/60">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
                  <Palette className="h-5 w-5 text-primary" />
                  <span>Props &amp; Named Keys</span>
                </h2>
                <p className="text-sm text-muted-foreground">
                  Pass these exact prop keys to{" "}
                  <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-muted text-foreground">
                    &lt;{exportSymbol} /&gt;
                  </code>
                  .
                </p>
              </div>

              {propsSpec.colors.length > 0 && (
                <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <code className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary">
                        color
                      </code>
                      <span className="text-xs text-muted-foreground">
                        Default: <code className="font-mono text-foreground">&quot;{propsSpec.colors[0]}&quot;</code>
                      </span>
                    </div>
                    {propsSpec.hasCustomColor && (
                      <span className="text-xs text-muted-foreground">
                        Also accepts <code className="font-mono text-foreground">customColor=&quot;#hex&quot;</code>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {propsSpec.colors.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-2 rounded-lg border border-border/70 bg-muted/25 px-3 py-1.5 font-mono text-xs text-foreground select-none"
                      >
                        <span
                          className={cn(
                            "h-3 w-3 rounded-full shrink-0",
                            COLOR_DOT_CLASSES[c] || "bg-muted-foreground"
                          )}
                        />
                        <span>&quot;{c}&quot;</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {propRows.length > 0 && (
                <div className="rounded-xl border border-border bg-card overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border/70 bg-muted/30">
                      <tr className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        <th className="px-4 py-3 font-medium">Prop</th>
                        <th className="px-4 py-3 font-medium hidden sm:table-cell">Description</th>
                        <th className="px-4 py-3 font-medium">Values</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {propRows.map((row) => (
                        <tr key={row.prop}>
                          <td className="px-4 py-3 align-top">
                            <code className="font-mono text-xs font-semibold text-foreground">
                              {row.prop}
                            </code>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground align-top hidden sm:table-cell">
                            {row.desc}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              {row.values.map((v) => (
                                <code
                                  key={v}
                                  className="rounded border border-border/60 bg-muted/25 px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                                >
                                  &quot;{v}&quot;
                                </code>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* ── 8. BOTTOM LABELED PREV / NEXT NAVIGATION ── */}
          <nav
            aria-label="Component pagination"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-8 border-t border-border/60"
          >
            {prevComponent ? (
              <Link
                href={`/components/${prevComponent.slug}`}
                className="group flex flex-col gap-1 rounded-xl border border-border bg-card px-5 py-4 transition-colors hover:border-foreground/40"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                  <span>Previous</span>
                </span>
                <span className="font-display text-sm font-semibold text-foreground truncate">
                  {prevComponent.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextComponent && (
              <Link
                href={`/components/${nextComponent.slug}`}
                className="group flex flex-col items-end gap-1 rounded-xl border border-border bg-card px-5 py-4 text-right transition-colors hover:border-foreground/40"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  <span>Next</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="font-display text-sm font-semibold text-foreground truncate">
                  {nextComponent.title}
                </span>
              </Link>
            )}
          </nav>
      </article>
    </div>
  );
}
