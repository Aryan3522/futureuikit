"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/contexts/ThemeContext";
import { createClient } from "@/lib/supabase-ssr/client";
import { cn } from "@/lib/utils";
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  BoxIcon,
  CheckIcon,
  CopyIcon,
  CreditCardIcon,
  LockIcon,
  MailIcon,
  MoonIcon,
  PaletteIcon,
  SearchIcon,
  Settings2Icon,
  ShieldCheckIcon,
  SparklesIcon,
  SunIcon,
  TerminalIcon,
  UserIcon,
} from "@/icons";

export interface DashboardComponentItem {
  id: string | number;
  title: string;
  slug: string;
  type: string;
  description: string;
  isNew?: boolean;
  isPremium: boolean;
}

export interface DashboardUserSummary {
  id: string;
  email: string;
  displayName: string;
  plan: "free" | "monthly" | "yearly";
  ownedSlugs: string[];
  preferences: {
    autopay: boolean;
    billingCycle: "monthly" | "yearly";
    currency: "USD" | "INR";
    invoiceEmails: boolean;
    billingEmail: string;
    taxId: string;
    releaseAlerts: boolean;
    packageManager: "npm" | "pnpm" | "yarn" | "bun";
    defaultColor: string;
    favorites: string[];
  };
}

type LibraryFilter = "free" | "owned-paid" | "all-paid" | "saved";
export type DashboardSection = "components" | "billing" | "preferences";

const PACKAGE_EXEC: Record<
  DashboardUserSummary["preferences"]["packageManager"],
  string
> = {
  npm: "npx futureuikit add",
  pnpm: "pnpm dlx futureuikit add",
  yarn: "yarn dlx futureuikit add",
  bun: "bunx futureuikit add",
};

const COLOR_SWATCHES = [
  { id: "default", label: "Default", dot: "bg-foreground" },
  { id: "indigo", label: "Indigo", dot: "bg-indigo-600" },
  { id: "violet", label: "Violet", dot: "bg-violet-600" },
  { id: "blue", label: "Blue", dot: "bg-blue-600" },
  { id: "emerald", label: "Emerald", dot: "bg-emerald-500" },
  { id: "rose", label: "Rose", dot: "bg-rose-500" },
  { id: "amber", label: "Amber", dot: "bg-amber-500" },
  { id: "sky", label: "Sky", dot: "bg-sky-500" },
  { id: "slate", label: "Slate", dot: "bg-slate-600" },
  { id: "orange", label: "Orange", dot: "bg-orange-500" },
] as const;

export function DashboardClient({
  user,
  items,
  freeCount,
  paidCount,
  initialSection = "components",
}: {
  user: DashboardUserSummary;
  items: DashboardComponentItem[];
  freeCount: number;
  paidCount: number;
  initialSection?: DashboardSection;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme() as {
    theme: string;
    toggleTheme: () => void;
  };

  const [prevInitialSection, setPrevInitialSection] =
    useState<DashboardSection>(initialSection);
  const [activeSection, setActiveSection] =
    useState<DashboardSection>(initialSection);

  if (initialSection !== prevInitialSection) {
    setPrevInitialSection(initialSection);
    setActiveSection(initialSection);
  }
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>("free");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const [nickname, setNickname] = useState(user.displayName);
  const [editingNickname, setEditingNickname] = useState(false);
  const [prefs, setPrefs] = useState(user.preferences);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const ownedPaidSet = useMemo(() => {
    if (user.plan === "monthly" || user.plan === "yearly") {
      return new Set(items.filter((i) => i.isPremium).map((i) => i.slug));
    }
    return new Set(user.ownedSlugs);
  }, [items, user.ownedSlugs, user.plan]);

  const favoritesSet = useMemo(
    () => new Set(prefs.favorites),
    [prefs.favorites]
  );

  const ownedPaidCount = ownedPaidSet.size;
  const totalOwnedCount = freeCount + ownedPaidCount;

  const filteredComponents = useMemo(() => {
    let list = items;

    if (libraryFilter === "free") {
      list = list.filter((i) => !i.isPremium);
    } else if (libraryFilter === "owned-paid") {
      list = list.filter((i) => i.isPremium && ownedPaidSet.has(i.slug));
    } else if (libraryFilter === "all-paid") {
      list = list.filter((i) => i.isPremium);
    } else if (libraryFilter === "saved") {
      list = list.filter((i) => favoritesSet.has(i.slug));
    }

    if (selectedCategory !== "all") {
      list = list.filter((i) => i.type === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.slug.toLowerCase().includes(q) ||
          i.type.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      );
    }

    return [...list].sort((a, b) => a.title.localeCompare(b.title));
  }, [
    items,
    libraryFilter,
    ownedPaidSet,
    favoritesSet,
    selectedCategory,
    searchQuery,
  ]);

  const categories = useMemo(() => {
    const base =
      libraryFilter === "free"
        ? items.filter((i) => !i.isPremium)
        : libraryFilter === "owned-paid"
        ? items.filter((i) => i.isPremium && ownedPaidSet.has(i.slug))
        : libraryFilter === "all-paid"
        ? items.filter((i) => i.isPremium)
        : items.filter((i) => favoritesSet.has(i.slug));
    return Array.from(new Set(base.map((i) => i.type))).sort();
  }, [items, libraryFilter, ownedPaidSet, favoritesSet]);

  const handleCopyCli = (slug: string) => {
    const cmd = `${PACKAGE_EXEC[prefs.packageManager]} ${slug}`;
    navigator.clipboard.writeText(cmd);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 1800);
    toast({
      title: "CLI command copied",
      description: cmd,
      position: "bottom-right",
    });
  };

  const handleSavePreferences = async (
    nextPrefs = prefs,
    nextNickname = nickname,
    successTitle = "Preferences saved"
  ) => {
    setSavingPrefs(true);
    try {
      const cleanNickname = nextNickname.trim() || "Builder";
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        data: {
          nickname: cleanNickname,
          full_name: cleanNickname,
          preferences: nextPrefs,
        },
      });
      if (error) throw error;
      setNickname(cleanNickname);
      setEditingNickname(false);
      toast({
        title: successTitle,
        description: `Updated for ${cleanNickname}.`,
        position: "bottom-right",
        color: "emerald",
      });
      router.refresh();
    } catch (err) {
      toast({
        title: "Could not save preferences",
        description:
          err instanceof Error ? err.message : "Please try again shortly.",
        position: "bottom-right",
        color: "rose",
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const toggleFavorite = (slug: string) => {
    const exists = favoritesSet.has(slug);
    const nextFavorites = exists
      ? prefs.favorites.filter((s) => s !== slug)
      : [...prefs.favorites, slug];
    const nextPrefs = { ...prefs, favorites: nextFavorites };
    setPrefs(nextPrefs);
    handleSavePreferences(
      nextPrefs,
      nickname,
      exists ? "Removed from saved" : "Saved to favorites"
    );
  };

  const handlePasswordReset = async () => {
    if (!user.email) return;
    setSendingReset(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      toast({
        title: "Password reset email sent",
        description: "Check your inbox for a secure password reset link.",
        position: "bottom-right",
        color: "emerald",
      });
    } catch (err) {
      toast({
        title: "Reset failed",
        description:
          err instanceof Error ? err.message : "Could not send reset email.",
        position: "bottom-right",
        color: "rose",
      });
    } finally {
      setSendingReset(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await createClient().auth.signOut();
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const switchFilter = (filter: LibraryFilter) => {
    setLibraryFilter(filter);
    setSelectedCategory("all");
  };

  const mainTabs: {
    id: DashboardSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "components", label: "Components", icon: BoxIcon },
    { id: "billing", label: "Billing & Autopay", icon: CreditCardIcon },
    { id: "preferences", label: "Preferences", icon: Settings2Icon },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-[calc(100vh-64px)] w-full px-4 sm:px-6 lg:px-8 py-12 bg-background">
        <div className="w-full space-y-8">
          {/* 1. UNIFIED HEADER */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
                  Welcome back, {nickname || "Builder"}
                </h1>
                <button
                  type="button"
                  onClick={() => setEditingNickname((prev) => !prev)}
                  className="h-8 px-3 rounded-[8px] border border-border bg-background hover:bg-muted/50 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {editingNickname ? "Cancel" : "Edit nickname"}
                </button>
              </div>

              {editingNickname && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSavePreferences(prefs, nickname, "Nickname updated");
                  }}
                  className="flex flex-wrap items-center gap-2 pt-2 max-w-md"
                >
                  <Input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="What should we call you?"
                    maxLength={32}
                    variant="outline"
                    color="default"
                    className="h-10 flex-1 min-w-[180px] rounded-[8px] bg-background"
                  />
                  <Button
                    type="submit"
                    variant="solid"
                    color="default"
                    disabled={savingPrefs}
                    className="h-10 px-4 rounded-[8px] text-xs font-medium"
                  >
                    {savingPrefs ? "Saving..." : "Save"}
                  </Button>
                </form>
              )}

              <p className="text-sm text-muted-foreground">
                Manage your components, CLI preferences, and billing in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="h-10 px-4 rounded-[8px] border border-border bg-card/50 inline-flex items-center gap-2 font-mono text-xs text-foreground">
                <ShieldCheckIcon className="w-4 h-4 text-primary" />
                <span>
                  {user.plan === "free"
                    ? "Free Core Plan"
                    : `Pro · ${user.plan}`}
                </span>
              </span>
              <Link
                href="/docs"
                className="h-10 px-4 rounded-[8px] border border-border bg-background hover:bg-muted/50 inline-flex items-center gap-2 text-xs font-medium text-foreground transition-colors"
              >
                <BookOpenIcon className="w-4 h-4" />
                <span>Docs</span>
              </Link>
              <Button
                type="button"
                variant="outline"
                color="default"
                onClick={handleSignOut}
                disabled={signingOut}
                className="h-10 px-4 rounded-[8px] text-xs font-medium"
              >
                {signingOut ? "Signing out..." : "Log out"}
              </Button>
            </div>
          </header>

          {/* 2. UNIFIED OVERVIEW STRIP */}
          <section
            aria-label="Account summary"
            className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border rounded-[12px] border border-border bg-card/40 overflow-hidden"
          >
            <div className="p-6 space-y-1">
              <span className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                Total Owned
              </span>
              <p className="font-display text-2xl font-semibold text-foreground tabular-nums">
                {totalOwnedCount}
              </p>
              <p className="text-xs text-muted-foreground">
                {freeCount} free · {ownedPaidCount} paid
              </p>
            </div>

            <div className="p-6 space-y-1">
              <span className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                Pro Access
              </span>
              <p className="font-display text-2xl font-semibold text-foreground tabular-nums">
                {ownedPaidCount} / {paidCount}
              </p>
              <p className="text-xs text-muted-foreground">
                Flagship modules unlocked
              </p>
            </div>

            <div className="p-6 space-y-1">
              <span className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                CLI Runner
              </span>
              <p className="font-mono text-xl font-semibold text-foreground">
                {prefs.packageManager}
              </p>
              <p className="text-xs text-muted-foreground">
                Default package manager
              </p>
            </div>

            <div className="p-6 space-y-1">
              <span className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                Autopay
              </span>
              <p className="font-display text-2xl font-semibold text-foreground">
                {prefs.autopay ? "Enabled" : "Manual"}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {prefs.billingCycle} · {prefs.currency}
              </p>
            </div>
          </section>

          {/* 3. CLEAN UNDERLINE NAVIGATION BAR */}
          <LayoutGroup id="dashboard-nav-tabs">
            <nav
              aria-label="Dashboard sections"
              className="flex items-center gap-6 border-b border-border overflow-x-auto"
            >
              {mainTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSection(tab.id)}
                    className={cn(
                      "relative py-3 inline-flex items-center gap-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {active && (
                      <motion.span
                        layoutId="dashboard-tab-underline"
                        initial={false}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 36,
                          mass: 0.7,
                        }}
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-foreground"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* 4. SECTION CONTENT */}
          <AnimatePresence mode="wait">
            {/* ─── COMPONENTS TAB ─── */}
            {activeSection === "components" && (
              <motion.section
                key="components"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="space-y-6"
              >
                {/* Filter Toolbar */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => switchFilter("free")}
                      className={cn(
                        "h-10 px-4 rounded-[8px] inline-flex items-center gap-2 text-xs font-medium border transition-colors cursor-pointer",
                        libraryFilter === "free"
                          ? "bg-foreground text-background border-foreground"
                          : "bg-background text-foreground border-border hover:bg-muted/50"
                      )}
                    >
                      <TerminalIcon className="w-4 h-4" />
                      <span>All Free ({freeCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => switchFilter("owned-paid")}
                      className={cn(
                        "h-10 px-4 rounded-[8px] inline-flex items-center gap-2 text-xs font-medium border transition-colors cursor-pointer",
                        libraryFilter === "owned-paid"
                          ? "bg-foreground text-background border-foreground"
                          : "bg-background text-foreground border-border hover:bg-muted/50"
                      )}
                    >
                      <ShieldCheckIcon className="w-4 h-4" />
                      <span>My Paid ({ownedPaidCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => switchFilter("all-paid")}
                      className={cn(
                        "h-10 px-4 rounded-[8px] inline-flex items-center gap-2 text-xs font-medium border transition-colors cursor-pointer",
                        libraryFilter === "all-paid"
                          ? "bg-foreground text-background border-foreground"
                          : "bg-background text-foreground border-border hover:bg-muted/50"
                      )}
                    >
                      <SparklesIcon className="w-4 h-4" />
                      <span>All Paid ({paidCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => switchFilter("saved")}
                      className={cn(
                        "h-10 px-4 rounded-[8px] inline-flex items-center gap-2 text-xs font-medium border transition-colors cursor-pointer",
                        libraryFilter === "saved"
                          ? "bg-foreground text-background border-foreground"
                          : "bg-background text-foreground border-border hover:bg-muted/50"
                      )}
                    >
                      <span>Saved ({prefs.favorites.length})</span>
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative w-full sm:w-64">
                      <SearchIcon className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        type="text"
                        placeholder="Search components..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        variant="outline"
                        color="default"
                        className="h-10 pl-10 rounded-[8px] bg-background"
                      />
                    </div>
                    {categories.length > 0 && (
                      <select
                        aria-label="Filter by category"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="h-10 px-3 rounded-[8px] border border-border bg-background text-xs font-medium text-foreground focus:outline-none focus:border-foreground"
                      >
                        <option value="all">All categories</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Uniform Architectural Directory Table */}
                {filteredComponents.length > 0 ? (
                  <div className="rounded-[12px] border border-border bg-card/40 divide-y divide-border overflow-hidden">
                    {filteredComponents.map((item) => {
                      const isOwned =
                        !item.isPremium || ownedPaidSet.has(item.slug);
                      const isCopied = copiedSlug === item.slug;
                      const isFav = favoritesSet.has(item.slug);

                      return (
                        <div
                          key={item.slug}
                          className="p-4 sm:px-6 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/components/${item.slug}`}
                                className="font-display text-base font-medium text-foreground hover:text-primary transition-colors"
                              >
                                {item.title}
                              </Link>
                              <span className="font-mono text-[11px] text-muted-foreground">
                                · {item.type}
                              </span>
                              {item.isNew && (
                                <span className="px-2 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 font-mono text-[10px] leading-none text-emerald-600 dark:text-emerald-400">
                                  New
                                </span>
                              )}
                              {item.isPremium ? (
                                isOwned ? (
                                  <span className="px-2 py-1 rounded-full border border-primary/40 bg-primary/10 font-mono text-[10px] leading-none text-primary">
                                    Owned Pro
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-amber-500/40 bg-amber-500/10 font-mono text-[10px] leading-none text-amber-600 dark:text-amber-400">
                                    <LockIcon className="w-3 h-3" />
                                    <span>Pro</span>
                                  </span>
                                )
                              ) : (
                                <span className="px-2 py-1 rounded-full border border-border bg-background font-mono text-[10px] leading-none text-muted-foreground">
                                  Free MIT
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleFavorite(item.slug)}
                              aria-label={
                                isFav ? "Remove from saved" : "Save component"
                              }
                              title={isFav ? "Saved" : "Save to favorites"}
                              className={cn(
                                "h-10 w-10 rounded-[8px] border inline-flex items-center justify-center transition-colors cursor-pointer",
                                isFav
                                  ? "border-primary/50 bg-primary/10 text-primary"
                                  : "border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted/50"
                              )}
                            >
                              <SparklesIcon className="w-4 h-4" />
                            </button>

                            {isOwned ? (
                              <button
                                type="button"
                                onClick={() => handleCopyCli(item.slug)}
                                className="h-10 px-4 rounded-[8px] border border-border bg-background hover:bg-muted/50 inline-flex items-center gap-2 font-mono text-xs text-foreground transition-colors cursor-pointer"
                              >
                                {isCopied ? (
                                  <CheckIcon className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <CopyIcon className="w-4 h-4 text-muted-foreground" />
                                )}
                                <span>
                                  {isCopied ? "Copied" : `${item.slug}`}
                                </span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setActiveSection("billing")}
                                className="h-10 px-4 rounded-[8px] border border-border bg-background hover:bg-muted/50 inline-flex items-center gap-2 text-xs font-medium text-foreground transition-colors cursor-pointer"
                              >
                                <CreditCardIcon className="w-4 h-4" />
                                <span>Get Pro</span>
                              </button>
                            )}

                            <Link
                              href={`/components/${item.slug}`}
                              className="h-10 px-4 rounded-[8px] bg-foreground text-background hover:opacity-90 inline-flex items-center gap-2 text-xs font-medium transition-opacity"
                            >
                              <span>Preview</span>
                              <ArrowUpRightIcon className="w-4 h-4" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-12 rounded-[12px] border border-dashed border-border bg-card/30 text-center space-y-4">
                    <p className="text-sm text-muted-foreground">
                      {libraryFilter === "owned-paid" && ownedPaidCount === 0
                        ? "You do not own any paid Pro components yet. You have full access to all free MIT components."
                        : libraryFilter === "saved"
                        ? "You have no saved components yet. Click the sparkle button on any component to save it here."
                        : "No components match your current search."}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <Button
                        type="button"
                        variant="solid"
                        color="default"
                        onClick={() => switchFilter("all-paid")}
                        className="h-10 px-4 rounded-[8px] text-xs font-medium"
                      >
                        Browse All Paid ({paidCount})
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        color="default"
                        onClick={() => switchFilter("free")}
                        className="h-10 px-4 rounded-[8px] text-xs font-medium"
                      >
                        Browse All Free ({freeCount})
                      </Button>
                    </div>
                  </div>
                )}
              </motion.section>
            )}

            {/* ─── BILLING & AUTOPAY TAB ─── */}
            {activeSection === "billing" && (
              <motion.section
                key="billing"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                <div className="lg:col-span-7 p-6 sm:p-8 rounded-[12px] border border-border bg-card/40 space-y-6">
                  <div className="flex items-center justify-between gap-4 pb-6 border-b border-border">
                    <div className="space-y-1">
                      <h2 className="font-display text-xl font-semibold text-foreground">
                        Payment Preferences &amp; Autopay
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Configure renewal automation, billing cycle, and invoice details.
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full border border-border bg-background font-mono text-xs text-foreground">
                      {user.plan === "free" ? "Free Core" : `Pro · ${user.plan}`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-[8px] border border-border bg-background">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        Automatic Renewal (Autopay)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Keep active Pro plans renewing automatically each cycle.
                      </p>
                    </div>
                    <Switch
                      checked={prefs.autopay}
                      onCheckedChange={(checked) => {
                        const next = { ...prefs, autopay: checked };
                        setPrefs(next);
                        handleSavePreferences(
                          next,
                          nickname,
                          checked ? "Autopay enabled" : "Autopay paused"
                        );
                      }}
                      color="indigo"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-[8px] border border-border bg-background">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        Email Invoices &amp; Renewal Notices
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Receive PDF receipts and a reminder before any charge.
                      </p>
                    </div>
                    <Switch
                      checked={prefs.invoiceEmails}
                      onCheckedChange={(checked) => {
                        const next = { ...prefs, invoiceEmails: checked };
                        setPrefs(next);
                        handleSavePreferences(
                          next,
                          nickname,
                          "Invoice preferences updated"
                        );
                      }}
                      color="indigo"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="billing-email"
                        className="block text-xs font-medium text-foreground"
                      >
                        Invoice Recipient Email
                      </label>
                      <div className="relative">
                        <MailIcon className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          id="billing-email"
                          type="email"
                          value={prefs.billingEmail}
                          onChange={(e) =>
                            setPrefs((p) => ({
                              ...p,
                              billingEmail: e.target.value,
                            }))
                          }
                          placeholder={user.email || "billing@company.com"}
                          variant="outline"
                          color="default"
                          className="h-10 pl-10 rounded-[8px] bg-background"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="tax-id"
                        className="block text-xs font-medium text-foreground"
                      >
                        Tax / GST / VAT ID (Optional)
                      </label>
                      <Input
                        id="tax-id"
                        type="text"
                        value={prefs.taxId}
                        onChange={(e) =>
                          setPrefs((p) => ({ ...p, taxId: e.target.value }))
                        }
                        placeholder="e.g. 27AABCU9603R1ZM"
                        variant="outline"
                        color="default"
                        className="h-10 px-3 rounded-[8px] bg-background"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="block text-xs font-medium text-foreground">
                        Billing Cycle
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(["monthly", "yearly"] as const).map((cycle) => (
                          <button
                            key={cycle}
                            type="button"
                            onClick={() =>
                              setPrefs((p) => ({ ...p, billingCycle: cycle }))
                            }
                            className={cn(
                              "h-10 rounded-[8px] border text-xs font-medium capitalize transition-colors cursor-pointer",
                              prefs.billingCycle === cycle
                                ? "bg-foreground text-background border-foreground"
                                : "bg-background text-muted-foreground border-border hover:text-foreground"
                            )}
                          >
                            {cycle}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-medium text-foreground">
                        Preferred Currency
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(["USD", "INR"] as const).map((cur) => (
                          <button
                            key={cur}
                            type="button"
                            onClick={() =>
                              setPrefs((p) => ({ ...p, currency: cur }))
                            }
                            className={cn(
                              "h-10 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer",
                              prefs.currency === cur
                                ? "bg-foreground text-background border-foreground"
                                : "bg-background text-muted-foreground border-border hover:text-foreground"
                            )}
                          >
                            {cur}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      type="button"
                      variant="solid"
                      color="default"
                      disabled={savingPrefs}
                      onClick={() =>
                        handleSavePreferences(
                          prefs,
                          nickname,
                          "Billing settings saved"
                        )
                      }
                      className="h-10 px-6 rounded-[8px] text-xs font-medium"
                    >
                      {savingPrefs ? "Saving..." : "Save Billing Settings"}
                    </Button>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 rounded-[12px] border border-border bg-card/40 space-y-6 h-fit">
                  <div className="flex items-center justify-between gap-3 pb-6 border-b border-border">
                    <h2 className="font-display text-xl font-semibold text-foreground">
                      Payment Method
                    </h2>
                    <CreditCardIcon className="w-5 h-5 text-muted-foreground" />
                  </div>

                  <div className="p-4 rounded-[8px] border border-dashed border-border bg-background space-y-2">
                    <p className="text-sm font-medium text-foreground">
                      No payment method saved
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Cards or UPI mandates added during Pro checkout will appear here for autopay control.
                    </p>
                  </div>

                  <div className="divide-y divide-border text-xs">
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-muted-foreground">Free MIT Registry</span>
                      <span className="font-mono text-foreground">{freeCount} components</span>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-muted-foreground">Owned Pro Modules</span>
                      <span className="font-mono text-foreground">
                        {ownedPaidCount} / {paidCount}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-muted-foreground">Commercial Projects</span>
                      <span className="font-mono text-foreground">Unlimited</span>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {/* ─── PREFERENCES TAB ─── */}
            {activeSection === "preferences" && (
              <motion.section
                key="preferences"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                <div className="lg:col-span-7 p-6 sm:p-8 rounded-[12px] border border-border bg-card/40 space-y-6">
                  <div className="pb-6 border-b border-border space-y-1">
                    <h2 className="font-display text-xl font-semibold text-foreground">
                      Account &amp; Developer Preferences
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Update your nickname, CLI runner, and default design system tokens.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="pref-nickname"
                        className="block text-xs font-medium text-foreground"
                      >
                        Nickname (What should we call you?)
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          id="pref-nickname"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          maxLength={32}
                          placeholder="Enter your nickname"
                          variant="outline"
                          color="default"
                          className="h-10 pl-10 rounded-[8px] bg-background"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="pref-email"
                        className="block text-xs font-medium text-foreground"
                      >
                        Account Email
                      </label>
                      <Input
                        id="pref-email"
                        value={user.email}
                        disabled
                        variant="outline"
                        color="default"
                        className="h-10 rounded-[8px] bg-muted/40"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-foreground">
                      CLI Package Manager
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(["npm", "pnpm", "yarn", "bun"] as const).map((pm) => (
                        <button
                          key={pm}
                          type="button"
                          onClick={() =>
                            setPrefs((p) => ({ ...p, packageManager: pm }))
                          }
                          className={cn(
                            "h-10 rounded-[8px] border font-mono text-xs transition-colors cursor-pointer",
                            prefs.packageManager === pm
                              ? "bg-foreground text-background border-foreground"
                              : "bg-background text-muted-foreground border-border hover:text-foreground"
                          )}
                        >
                          {pm}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                      <PaletteIcon className="w-4 h-4 text-muted-foreground" />
                      <span>Default Component Accent</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_SWATCHES.map((swatch) => (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() =>
                            setPrefs((p) => ({ ...p, defaultColor: swatch.id }))
                          }
                          className={cn(
                            "h-10 px-3 rounded-[8px] border inline-flex items-center gap-2 text-xs transition-colors cursor-pointer",
                            prefs.defaultColor === swatch.id
                              ? "bg-foreground text-background border-foreground"
                              : "bg-background text-muted-foreground border-border hover:text-foreground"
                          )}
                        >
                          <span
                            className={cn("w-2 h-2 rounded-full", swatch.dot)}
                          />
                          <span>{swatch.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-[8px] border border-border bg-background">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        New Component Release Updates
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Notify me when new UI primitives or 3D blocks ship.
                      </p>
                    </div>
                    <Switch
                      checked={prefs.releaseAlerts}
                      onCheckedChange={(checked) =>
                        setPrefs((p) => ({ ...p, releaseAlerts: checked }))
                      }
                      color="indigo"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button
                      type="button"
                      variant="solid"
                      color="default"
                      disabled={savingPrefs}
                      onClick={() =>
                        handleSavePreferences(
                          prefs,
                          nickname,
                          "Preferences saved"
                        )
                      }
                      className="h-10 px-6 rounded-[8px] text-xs font-medium"
                    >
                      {savingPrefs ? "Saving..." : "Save Preferences"}
                    </Button>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 rounded-[12px] border border-border bg-card/40 space-y-6 h-fit">
                  <div className="pb-6 border-b border-border space-y-1">
                    <h2 className="font-display text-xl font-semibold text-foreground">
                      Appearance &amp; Security
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Theme polarity, password management, and session control.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-[8px] border border-border bg-background">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        Website Theme
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {theme === "dark" ? "Obsidian Dark" : "Alabaster Light"}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      color="default"
                      onClick={toggleTheme}
                      className="h-10 px-4 rounded-[8px] gap-2 text-xs font-medium"
                    >
                      {theme === "dark" ? (
                        <>
                          <SunIcon className="w-4 h-4" />
                          <span>Light</span>
                        </>
                      ) : (
                        <>
                          <MoonIcon className="w-4 h-4" />
                          <span>Dark</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-[8px] border border-border bg-background">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        Password Reset
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Email a secure password reset link.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      color="default"
                      disabled={sendingReset}
                      onClick={handlePasswordReset}
                      className="h-10 px-4 rounded-[8px] text-xs font-medium shrink-0"
                    >
                      {sendingReset ? "Sending..." : "Send Link"}
                    </Button>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
                    <span className="text-xs text-muted-foreground">
                      End current session
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      color="rose"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="h-10 px-4 rounded-[8px] text-xs font-medium"
                    >
                      {signingOut ? "Signing out..." : "Log out"}
                    </Button>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </MotionConfig>
  );
}
