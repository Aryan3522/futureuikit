"use client";

import React, { useState, useMemo, useSyncExternalStore } from "react";
import { componentsList } from "@/data/component-library-data";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Check,
  Copy,
  ArrowRight,
  Grid,
  List,
  Link as LinkIcon,
  ChevronRight,
  Crown,
  Terminal,
} from "lucide-react";
import { Search } from "@/components/ui/search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { KbdGroup } from "@/components/ui/kbd";
import { CompsDocTabs } from "@/components/internal/CompsDocTabs";
import { ComponentCardPreview } from "@/components/internal/component-card-preview";
import { isPremiumSlug, PACKAGE_VERSION } from "@/lib/site-config";

type ViewMode = "list" | "grid" | "links";

function getShortPreview(text: string, maxChars = 90): string {
  const firstSentence = text.split(/(?<=[.!?])\s+/)[0]?.trim() || text.trim();
  if (firstSentence.length <= maxChars) return firstSentence;
  const trimmed = firstSentence.slice(0, maxChars);
  const lastSpace = trimmed.lastIndexOf(" ");
  return `${(lastSpace > 40 ? trimmed.slice(0, lastSpace) : trimmed).trim()}...`;
}

function subscribeViewMode(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("future-ui-view-change", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("future-ui-view-change", notify);
  };
}

function readViewMode(): ViewMode {
  try {
    const mode = localStorage.getItem("future-ui-view-mode");
    return mode === "list" || mode === "links" ? mode : "grid";
  } catch {
    return "grid";
  }
}

export default function Comps() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const viewMode = useSyncExternalStore(subscribeViewMode, readViewMode, () => "grid");
  const [searchQuery, setSearchQuery] = useState("");

  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "components";
  const selectedCategory = searchParams.get("category");


  const handleViewModeChange = (mode: ViewMode) => {
    localStorage.setItem("future-ui-view-mode", mode);
    window.dispatchEvent(new Event("future-ui-view-change"));
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of componentsList) {
      counts.set(item.type, (counts.get(item.type) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));
  }, []);

  const matchesCategory = (itemType: string, target: string) =>
    itemType.trim().toLowerCase() === target.trim().toLowerCase();

  const resolvedCategoryLabel = useMemo(() => {
    if (!selectedCategory) return null;
    const match = availableCategories.find((c) => matchesCategory(c.type, selectedCategory));
    return match ? match.type : selectedCategory;
  }, [availableCategories, selectedCategory]);

  const displayedComponents = useMemo(() => {
    let filtered = componentsList;
    if (selectedCategory) {
      filtered = filtered.filter((c) => matchesCategory(c.type, selectedCategory));
    }
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q)
      );
    }
    return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  }, [selectedCategory, searchQuery]);

  return (
    <div className="w-full relative z-10 min-w-0">
      <div className="flex-1 min-w-0 w-full">
        <CompsDocTabs
          activeTab={activeTab}
          copiedId={copiedId}
          copyText={copyText}
        />

        {activeTab === "components" && (
          <div className="w-full min-w-0 space-y-10 pb-12">
            {/* Page Header */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" color="default" shape="rounded" spacing="2x" className="font-mono-label text-[11px]">
                  v{PACKAGE_VERSION} Stable
                </Badge>
                <Badge variant="secondary" color="default" shape="rounded" spacing="2x" className="font-mono-label text-[11px]">
                  TypeScript Native
                </Badge>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
                Components
              </h1>
              <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
                Production-ready React 19 &amp; Tailwind CSS 4 primitives, layout blocks, forms, and interactive modules. Copy source files straight into your project with zero runtime lock-in.
              </p>
            </section>

            {/* Quick Install Strip */}
            <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <Card variant="outline" color="default" theme="default" shape="default" spacing="4x" className="xl:col-span-7 bg-card rounded-xl">
                <CardHeader className="p-4 sm:p-5 pb-3 gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
                      <Terminal className="size-4 text-muted-foreground" />
                      <span>Quick Installation</span>
                    </CardTitle>
                    <span className="font-mono-label text-[11px] text-muted-foreground">CLI</span>
                  </div>
                  <CardDescription className="text-xs sm:text-sm text-foreground/70">
                    Initialize Future UI tokens once, then add any component directly by slug.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-5 pt-0">
                  <div className="font-mono-label bg-muted/40 px-4 py-2.5 rounded-lg border border-border/60 flex items-center justify-between gap-3 overflow-x-auto">
                    <code className="text-sm text-foreground whitespace-nowrap">
                      <span className="text-muted-foreground mr-2">$</span>npx futureuikit init
                    </code>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => copyText("npx futureuikit init", "comp-init")}
                      aria-label="Copy init command"
                      className="shrink-0 h-8 w-8 p-0 cursor-pointer"
                    >
                      {copiedId === "comp-init" ? (
                        <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy size={15} />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="xl:col-span-5 grid grid-cols-3 gap-4 p-4 sm:p-5 rounded-xl border border-border/70 bg-card/50 items-center">
                {[
                  { step: "01", title: "Initialize", desc: "Run CLI init once" },
                  { step: "02", title: "Add Block", desc: "Copy owned .tsx" },
                  { step: "03", title: "Ship Fast", desc: "10 colors × 6 themes" },
                ].map((s) => (
                  <div key={s.step} className="space-y-1">
                    <span className="font-mono-label text-[10px] uppercase tracking-widest text-muted-foreground">{s.step}</span>
                    <p className="text-sm font-semibold text-foreground">{s.title}</p>
                    <p className="text-xs text-muted-foreground leading-snug">{s.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Directory Header + Search + View Switcher */}
            <section className="space-y-6">
              <div className="space-y-4 border-b border-border/60 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-foreground tracking-[-0.02em]">
                      {resolvedCategoryLabel ? resolvedCategoryLabel : "All Components"}
                    </h2>
                    {selectedCategory && (
                      <Link
                        href="/components?tab=components"
                        className="text-xs font-medium text-muted-foreground hover:text-foreground underline underline-offset-4"
                      >
                        Clear filter
                      </Link>
                    )}
                  </div>
                  <Badge variant="secondary" color="default" spacing="2x" className="font-mono-label text-xs shrink-0">
                    {displayedComponents.length} {displayedComponents.length === 1 ? "item" : "items"}
                  </Badge>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative group flex-1 sm:max-w-xs min-w-0">
                    <Search
                      variant="standard"
                      placeholder="Search components…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      clearable
                      fullWidth
                      className="bg-card/80 hover:bg-card border-border/70 rounded-lg"
                    />
                    <div className="absolute right-3 inset-y-0 hidden sm:flex items-center pointer-events-none">
                      <KbdGroup keys={["⌘", "K"]} size="sm" />
                    </div>
                  </div>

                  {/* View Mode Switcher: Grid (Cards) / List / Links */}
                  <div className="inline-flex items-center gap-1 bg-muted/40 p-1 rounded-lg border border-border/60 shrink-0 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => handleViewModeChange("grid")}
                      aria-pressed={viewMode === "grid"}
                      title="Cards View"
                      aria-label="Cards View"
                      className={cn(
                        "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer",
                        viewMode === "grid"
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                      )}
                    >
                      <Grid size={14} />
                      <span className="hidden sm:inline">Cards</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleViewModeChange("list")}
                      aria-pressed={viewMode === "list"}
                      title="List View"
                      aria-label="List View"
                      className={cn(
                        "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer",
                        viewMode === "list"
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                      )}
                    >
                      <List size={14} />
                      <span className="hidden sm:inline">List</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleViewModeChange("links")}
                      aria-pressed={viewMode === "links"}
                      title="Links View"
                      aria-label="Links View"
                      className={cn(
                        "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer",
                        viewMode === "links"
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                      )}
                    >
                      <LinkIcon size={14} />
                      <span className="hidden sm:inline">Links</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile/Tablet Category Filter Bar */}
              <div className="lg:hidden w-full max-w-full min-w-0 overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="flex items-center flex-nowrap gap-2 w-max py-1">
                  <Link
                    href="/components?tab=components"
                    className={cn(
                      "inline-flex items-center shrink-0 whitespace-nowrap h-8 px-3 rounded-full text-xs font-medium border transition-colors",
                      !selectedCategory
                        ? "bg-foreground text-background border-foreground"
                        : "bg-background text-foreground/75 border-border/70 hover:border-foreground/40"
                    )}
                  >
                    All
                  </Link>
                  {availableCategories.map((cat) => {
                    const active = Boolean(selectedCategory && matchesCategory(cat.type, selectedCategory));
                    return (
                      <Link
                        key={cat.type}
                        href={`/components?tab=components&category=${encodeURIComponent(cat.type)}`}
                        className={cn(
                          "inline-flex items-center gap-2 shrink-0 whitespace-nowrap h-8 px-3 rounded-full text-xs font-medium border transition-colors",
                          active
                            ? "bg-foreground text-background border-foreground"
                            : "bg-background text-foreground/75 border-border/70 hover:border-foreground/40"
                        )}
                      >
                        <span>{cat.type}</span>
                        <span className={cn("font-mono-label text-[10px]", active ? "opacity-80" : "text-muted-foreground")}>
                          {cat.count}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* ── 1. CARDS VIEW (Magic UI layout: 3-col, aspect-[16/10], video-ready) ── */}
              {viewMode === "grid" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {displayedComponents.map((item) => {
                    const isPremium = isPremiumSlug(item.slug);
                    return (
                      <Link
                        key={item.slug}
                        href={`/components/${item.slug}`}
                        className="group flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ComponentCardPreview
                          item={item}
                          className="border-b border-border/50"
                        />

                        <div className="flex flex-col gap-0.5 px-3.5 py-3 min-w-0">
                          <div className="flex items-center justify-between gap-2 min-w-0">
                            <span className="text-sm font-medium tracking-tight text-foreground truncate">
                              {item.title}
                            </span>
                            {(isPremium || item.isNew) && (
                              <span className="flex items-center gap-1.5 shrink-0">
                                {isPremium && (
                                  <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider border bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30">
                                    <Crown size={9} /> Pro
                                  </span>
                                )}
                                {item.isNew && (
                                  <span className="rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider border bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                                    New
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground line-clamp-1">
                            {getShortPreview(item.description, 88)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* ── 2. LIST VIEW (Refined editorial directory rows) ── */}
              {viewMode === "list" && (
                <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/50 overflow-hidden">
                  {displayedComponents.map((item) => {
                    const isPremium = isPremiumSlug(item.slug);
                    const cliCmd =
                      item.slug === "icons"
                        ? "npm install futureuikit"
                        : `npx futureuikit add ${item.slug}`;
                    return (
                      <div
                        key={item.slug}
                        className="group relative flex items-center gap-4 px-4 sm:px-5 py-3.5 transition-colors hover:bg-muted/30"
                      >
                        <Link
                          href={`/components/${item.slug}`}
                          className="flex flex-1 items-center gap-4 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                        >
                          {/* Miniature 16:10 preview thumbnail */}
                          <ComponentCardPreview
                            item={item}
                            compact
                            className="w-16 sm:w-20 shrink-0 rounded-md border border-border/60"
                          />

                          {/* Title & concise description */}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <h3 className="text-sm sm:text-[15px] font-medium tracking-tight text-foreground truncate">
                                {item.title}
                              </h3>
                              {isPremium && (
                                <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider border bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 shrink-0">
                                  <Crown size={9} /> Pro
                                </span>
                              )}
                              {item.isNew && (
                                <span className="rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider border bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shrink-0">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {getShortPreview(item.description, 105)}
                            </p>
                          </div>

                          {/* Category column */}
                          <span className="hidden md:inline-block w-28 text-right font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground shrink-0">
                            {item.type}
                          </span>
                        </Link>

                        {/* Quick CLI Copy (free components only) */}
                        <div className="flex items-center gap-2 shrink-0">
                          {!isPremium && (
                            <button
                              type="button"
                              onClick={() => copyText(cliCmd, `list-${item.slug}`)}
                              aria-label={`Copy install command for ${item.title}`}
                              title={`Copy: ${cliCmd}`}
                              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-background hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {copiedId === `list-${item.slug}` ? (
                                <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>
                          )}
                          <Link
                            href={`/components/${item.slug}`}
                            aria-label={`Open ${item.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground"
                          >
                            <ArrowRight size={15} />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ── 3. LINKS VIEW (Preserved clean directory) ── */}
              {viewMode === "links" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3">
                  {displayedComponents.map((item) => {
                    const isPremium = isPremiumSlug(item.slug);
                    return (
                      <Link
                        key={item.slug}
                        href={`/components/${item.slug}`}
                        className="group block min-w-0"
                      >
                        <div className="flex items-center justify-between py-3 border-b transition-colors gap-3 border-border/50 group-hover:border-foreground/40">
                          <span className="text-sm font-medium group-hover:translate-x-1 transition-transform flex items-center gap-2 min-w-0 text-foreground/80 group-hover:text-foreground">
                            <span className="truncate">{item.title}</span>
                            {isPremium && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 text-[9px] font-mono font-bold border rounded-[4px] tracking-widest uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40 shrink-0">
                                <Crown size={9} /> PRO
                              </span>
                            )}
                            {item.isNew && (
                              <span className="px-2 py-1 text-[9px] font-mono font-bold border rounded-[4px] tracking-widest uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shrink-0">
                                NEW
                              </span>
                            )}
                            <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-foreground shrink-0" />
                          </span>
                          <span className="font-mono-label text-[11px] uppercase font-medium transition-colors whitespace-nowrap shrink-0 text-muted-foreground group-hover:text-foreground/80">
                            {item.type}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {displayedComponents.length === 0 && (
                <div className="py-16 text-center border rounded-2xl border-dashed border-border/70 bg-muted/15">
                  <p className="text-muted-foreground text-sm font-medium">
                    No components found matching your filter.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
