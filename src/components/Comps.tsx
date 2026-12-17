"use client";

import React, { useState, useMemo, useEffect } from "react";
import { componentsList } from "@/data/component-library-data";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Check, Copy, ArrowRight, Grid, List, Link as LinkIcon, ChevronRight, Crown, Terminal } from "lucide-react";
import { Search } from "@/components/ui/search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { KbdGroup } from "@/components/ui/kbd";
import { CompsDocTabs } from "@/components/internal/CompsDocTabs";
import { isPremiumSlug, PACKAGE_VERSION } from "@/lib/site-config";

type ViewMode = "list" | "grid" | "links";

function getShortPreview(text: string, maxChars = 90): string {
  const firstSentence = text.split(/(?<=[.!?])\s+/)[0]?.trim() || text.trim();
  if (firstSentence.length <= maxChars) return firstSentence;
  const trimmed = firstSentence.slice(0, maxChars);
  const lastSpace = trimmed.lastIndexOf(" ");
  return `${(lastSpace > 40 ? trimmed.slice(0, lastSpace) : trimmed).trim()}...`;
}

export default function Comps() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("links");
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "components";
  const selectedCategory = searchParams.get("category");

  useEffect(() => {
    const initTimeout = setTimeout(() => {
      setMounted(true);
      const savedMode = localStorage.getItem("future-ui-view-mode") as ViewMode;
      if (savedMode && ["list", "grid", "links"].includes(savedMode)) {
        setViewMode(savedMode);
      }
    }, 0);
    return () => clearTimeout(initTimeout);
  }, []);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem("future-ui-view-mode", mode);
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Compute unique categories for mobile filter pills (when sidebar is hidden)
  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of componentsList) {
      counts.set(item.type, (counts.get(item.type) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));
  }, []);

  // Filter components by selected category (case-insensitive so links like ?category=ui match "UI")
  const matchesCategory = (itemType: string, target: string) => {
    return itemType.trim().toLowerCase() === target.trim().toLowerCase();
  };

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
          <div className="w-full min-w-0 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Hero Section */}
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
                Components Library
              </h1>
              <p className="text-base sm:text-lg text-foreground/75 leading-relaxed max-w-3xl">
                Production-ready React 19 &amp; Tailwind CSS 4 primitives, layout blocks, forms, and 3D modules. Copy source files into your project with zero runtime lock-in and customize across 10 colors and 6 themes.
              </p>
            </section>

            {/* Quick Start & Real-World Workflow */}
            <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <Card variant="outline" color="default" theme="default" shape="default" spacing="4x" className="xl:col-span-7 bg-card/60 rounded-[12px]">
                <CardHeader className="p-4 sm:p-6 pb-3 gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
                      <Terminal className="size-4 text-muted-foreground" />
                      <span>Quick Installation</span>
                    </CardTitle>
                    <span className="font-mono-label text-xs text-muted-foreground">CLI</span>
                  </div>
                  <CardDescription className="text-xs sm:text-sm text-foreground/70">
                    Initialize Future UI tokens once, then install any component directly into your repo by slug.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0">
                  <div className="font-mono-label bg-muted/40 px-4 py-3 rounded-[8px] border border-border/60 flex items-center justify-between gap-3 overflow-x-auto">
                    <code className="text-sm text-foreground whitespace-nowrap">
                      <span className="text-muted-foreground mr-2">$</span>npx futureuikit init
                    </code>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => copyText("npx futureuikit init", "comp-init")}
                      aria-label="Copy init command"
                      className="shrink-0 h-8 w-8 p-0"
                    >
                      {copiedId === "comp-init" ? (
                        <Check size={16} className="text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 sm:p-6 rounded-[12px] border border-border/70 bg-card/40 items-center">
                {[
                  { step: "01", title: "Initialize", desc: "Run CLI init once" },
                  { step: "02", title: "Add Block", desc: "Copy owned .tsx code" },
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

            {/* Component List */}
            <section className="space-y-6">
              <div className="space-y-4 border-b border-border/60 pb-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground tracking-[-0.02em]">
                      {resolvedCategoryLabel ? resolvedCategoryLabel : "Core Primitives"}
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

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <p className="text-sm sm:text-[15px] text-foreground/75 leading-relaxed min-w-0">
                    The atomic building blocks of the Future UI ecosystem. Refined for performance, accessibility, and cross-component consistency.
                  </p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
                    <div className="relative group flex-1 sm:w-72 min-w-0">
                      <Search
                        variant="standard"
                        placeholder="Search components..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        clearable
                        fullWidth
                        className="bg-card/80 hover:bg-card border-border/70 rounded-[12px]"
                      />
                      <div className="absolute right-3 inset-y-0 hidden sm:flex items-center pointer-events-none">
                        <KbdGroup keys={["⌘", "K"]} size="sm" />
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-[12px] border border-border/60 shrink-0 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => handleViewModeChange("list")}
                        aria-pressed={viewMode === "list"}
                        className={cn("inline-flex items-center justify-center h-8 px-3 rounded-[8px] transition-colors", viewMode === "list" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground hover:bg-background/60")}
                        title="List View"
                        aria-label="List View"
                      >
                        <List size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewModeChange("grid")}
                        aria-pressed={viewMode === "grid"}
                        className={cn("inline-flex items-center justify-center h-8 px-3 rounded-[8px] transition-colors", viewMode === "grid" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground hover:bg-background/60")}
                        title="Grid View"
                        aria-label="Grid View"
                      >
                        <Grid size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewModeChange("links")}
                        aria-pressed={viewMode === "links"}
                        className={cn("inline-flex items-center justify-center h-8 px-3 rounded-[8px] transition-colors", viewMode === "links" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground hover:bg-background/60")}
                        title="Links View"
                        aria-label="Links View"
                      >
                        <LinkIcon size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile/Tablet Category Filter Bar (shown when sidebar is hidden below lg) */}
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

              {/* Display Components Based on View Mode */}
              {mounted && (
                <>
                  {viewMode === "list" && (
                    <div className="space-y-3">
                      {displayedComponents.map((item, idx) => {
                        const isPremium = isPremiumSlug(item.slug);
                        return (
                          <Link
                            key={idx}
                            href={`/components/${item.slug}`}
                            className="block border p-4 sm:p-5 rounded-[12px] transition-colors cursor-pointer group bg-card/60 border-border/70 hover:border-foreground/40"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="font-display text-base sm:text-lg text-foreground font-semibold tracking-tight leading-snug">{item.title}</h4>
                                  {isPremium && (
                                    <span className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-bold border rounded-[4px] tracking-widest uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40 shrink-0">
                                      <Crown size={11} /> PRO
                                    </span>
                                  )}
                                  {item.isNew && (
                                    <span className="px-2 py-1 text-[10px] font-mono font-bold border rounded-[4px] tracking-widest uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shrink-0">
                                      NEW
                                    </span>
                                  )}
                                </div>
                                <p className="text-foreground/75 text-sm leading-relaxed line-clamp-1">{getShortPreview(item.description, 110)}</p>
                              </div>
                              <ArrowRight className="w-4 h-4 transition-transform shrink-0 group-hover:translate-x-1 text-muted-foreground group-hover:text-foreground" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {viewMode === "grid" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                      {displayedComponents.map((item, idx) => {
                        const isPremium = isPremiumSlug(item.slug);
                        return (
                          <Link
                            key={idx}
                            href={`/components/${item.slug}`}
                            className="flex flex-col justify-between gap-4 border p-5 rounded-[12px] transition-colors cursor-pointer group h-full min-w-0 bg-card/60 border-border/70 hover:border-foreground/40"
                          >
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2 min-h-5">
                                <span className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                                  {item.type}
                                </span>
                                {(isPremium || item.isNew) && (
                                  <div className="flex items-center gap-2 shrink-0">
                                    {isPremium && (
                                      <span className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-bold border rounded-[4px] tracking-widest uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40">
                                        <Crown size={11} /> PRO
                                      </span>
                                    )}
                                    {item.isNew && (
                                      <span className="px-2 py-1 text-[10px] font-mono font-bold border rounded-[4px] tracking-widest uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                                        NEW
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                              <h4 className="font-display text-base sm:text-lg text-foreground font-semibold tracking-tight leading-snug">{item.title}</h4>
                              <p className="text-foreground/75 text-sm leading-relaxed line-clamp-2">{getShortPreview(item.description, 95)}</p>
                            </div>
                            <div className="flex justify-end">
                              <ArrowRight className="w-4 h-4 transition-transform shrink-0 group-hover:translate-x-1 text-muted-foreground group-hover:text-foreground" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {viewMode === "links" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3">
                      {displayedComponents.map((item, idx) => {
                        const isPremium = isPremiumSlug(item.slug);
                        return (
                          <Link
                            key={idx}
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
                    <div className="py-16 text-center border rounded-[16px] border-dashed border-border/70 bg-muted/15">
                      <p className="text-muted-foreground text-sm font-medium">No components found matching your filter.</p>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
