"use client";

import { PremiumSource } from "./premium-source";
import { TestHistory } from "./test-history";
import { AccessTokensPanel } from "./access-tokens-panel";
import {
  WorkspaceAlert,
  WorkspaceBadge,
  WorkspaceFrameHeader,
  WorkspaceSectionHeader,
  WorkspaceShell,
  type WorkspaceTabId,
} from "./workspace-shell";
import type { AccessTokenSummary } from "@/lib/premium/tokens";
import type { TestOrder } from "@/lib/premium/test-orders";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";
import { createClient } from "@/lib/supabase-ssr/client";
import { cn } from "@/lib/utils";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  CreditCardIcon,
  LockIcon,
  MoonIcon,
  PaletteIcon,
  SearchIcon,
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
  plan: "lifetime_bundle" | "free" | "monthly" | "yearly";
  ownedSlugs: string[];
  accessTokens: AccessTokenSummary[] | null;
  staff?: "owner" | "admin" | "reviewer" | "viewer" | null;
  ordersBadge?: number;
  reviewsBadge?: number;
  isTest?: boolean;
  testOrders?: TestOrder[] | null;
  preferences: {
    autopay: boolean;
    billingCycle: "monthly" | "yearly";
    currency: "USD" | "INR";
    invoiceEmails: boolean;
    billingEmail: string;
    taxId: string;
    packageManager: "npm" | "pnpm" | "yarn" | "bun";
    defaultColor: string;
    favorites: string[];
  };
}

type LibraryFilter = "free" | "owned-paid" | "all-paid" | "saved";
export type DashboardSection = "components" | "tokens" | "billing" | "preferences";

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
  accessWarning,
}: {
  user: DashboardUserSummary;
  items: DashboardComponentItem[];
  freeCount: number;
  paidCount: number;
  initialSection?: DashboardSection;
  accessWarning?: React.ReactNode;
}) {
  const router = useRouter();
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
    return new Set(user.ownedSlugs);
  }, [user.ownedSlugs]);

  const favoritesSet = useMemo(
    () => new Set(prefs.favorites),
    [prefs.favorites]
  );

  const ownedPaidCount = ownedPaidSet.size;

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
    toast.success("CLI command copied", { description: cmd });
  };

  const handleSavePreferences = async (
    nextPrefs = prefs,
    nextNickname = nickname,
    successTitle = "Preferences saved",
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
      toast.success(successTitle, { description: `Updated for ${cleanNickname}.` });
      router.refresh();
    } catch (err) {
      toast.error("Could not save preferences", {
        description:
          err instanceof Error ? err.message : "Please try again shortly.",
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
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) throw error;
      toast.success("Password reset email sent", {
        description: "Check your inbox for a secure password reset link.",
      });
    } catch (err) {
      toast.error("Reset failed", {
        description:
          err instanceof Error ? err.message : "Could not send reset email.",
      });
    } finally {
      setSendingReset(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const { error } = await createClient().auth.signOut({ scope: "local" });
      if (error) throw error;
      window.location.replace("/login");
    } catch {
      setSigningOut(false);
      toast.error("Sign out failed", {
        description: "Check your connection and retry.",
      });
    }
  };

  const switchFilter = (filter: LibraryFilter) => {
    setLibraryFilter(filter);
    setSelectedCategory("all");
  };

  const tabToSection: Partial<Record<WorkspaceTabId, DashboardSection>> = {
    library: "components",
    tokens: "tokens",
    billing: "billing",
    settings: "preferences",
  };

  const sectionToTab: Record<DashboardSection, WorkspaceTabId> = {
    components: "library",
    tokens: "tokens",
    billing: "billing",
    preferences: "settings",
  };

  const handleTabSelect = (tabId: WorkspaceTabId) => {
    const nextSection = tabToSection[tabId];
    if (!nextSection) return;
    setActiveSection(nextSection);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextSection === "components") {
        url.searchParams.delete("section");
      } else {
        url.searchParams.set("section", nextSection);
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  };

  const componentTitleMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of items) map[item.slug] = item.title;
    return map;
  }, [items]);

  const planLabel =
    user.staff === "owner"
      ? "Owner"
      : user.plan === "free"
        ? "Free Core"
        : `Pro · ${user.plan.replace("_", " ")}`;

  const activeTokenCount =
    user.accessTokens?.filter((t) => t.status === "active").length ?? 0;

  return (
    <MotionConfig reducedMotion="user">
      <WorkspaceShell>
        {/* Fixed header + uniform tab buttons (identical coordinates across all tabs) */}
        <WorkspaceFrameHeader
          activeTab={sectionToTab[activeSection]}
          role={user.staff}
          badgeLabel={planLabel}
          ordersBadge={user.ordersBadge}
          reviewsBadge={user.reviewsBadge}
          onTabSelect={handleTabSelect}
        />

        {accessWarning}

        {/* 4. SECTION CONTENT */}
        <AnimatePresence mode="wait">
          {/* ─── LIBRARY TAB ─── */}
          {activeSection === "components" && (
            <motion.section
              key="components"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="space-y-6"
            >
              <WorkspaceSectionHeader
                title={`Welcome back, ${nickname || "Builder"}`}
                description="Find a component, preview it or copy its install command."
                actions={
                  <button
                    type="button"
                    onClick={() => setEditingNickname((prev) => !prev)}
                    className="h-9 px-3.5 rounded-[8px] border border-border bg-background hover:bg-muted/50 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {editingNickname ? "Cancel" : "Edit nickname"}
                  </button>
                }
              >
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
              </WorkspaceSectionHeader>

              {(user.ordersBadge ?? 0) > 0 && (
                <Link href="/dashboard/orders" className="flex items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm font-medium">
                  <span>{user.ordersBadge} {user.ordersBadge === 1 ? "order needs" : "orders need"} payment or verification</span>
                  <span className="inline-flex items-center gap-1 shrink-0">View orders <ArrowUpRightIcon className="size-4" /></span>
                </Link>
              )}
              <section aria-label="Library overview" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-[1.55fr_1fr_1fr] shadow-sm">
                <button type="button" onClick={() => switchFilter("owned-paid")}
                  className="group col-span-2 sm:col-span-1 cursor-pointer bg-card p-5 sm:p-6 text-left transition-colors hover:bg-muted">
                  <span className="flex items-center justify-between gap-2 text-sm font-medium">
                    Premium library
                    <span className="font-mono text-xs tabular-nums">{ownedPaidCount} / {paidCount} unlocked</span>
                  </span>
                  <span aria-hidden="true" className="mt-4 flex h-6 gap-1">
                    {Array.from({ length: paidCount }, (_, i) => (
                      <span key={i} className={cn("flex-1 rounded-sm", i < ownedPaidCount ? "bg-indigo-600 dark:bg-indigo-400" : "bg-muted-foreground/20")} />
                    ))}
                  </span>
                </button>
                <button type="button" onClick={() => handleTabSelect("tokens")} className="group cursor-pointer bg-card p-5 sm:p-6 text-left transition-colors hover:bg-muted">
                  <span className="flex items-center justify-between text-sm text-muted-foreground">Active tokens <ArrowUpRightIcon className="size-4 group-hover:text-foreground" /></span>
                  <span className="mt-2 block font-display text-2xl font-semibold tabular-nums">{user.accessTokens ? activeTokenCount : <span className="text-xs text-muted-foreground">Unavailable</span>}</span>
                </button>
                <button type="button" onClick={() => switchFilter("saved")} className="group cursor-pointer bg-card p-5 sm:p-6 text-left transition-colors hover:bg-muted">
                  <span className="flex items-center justify-between text-sm text-muted-foreground">Saved components <ArrowUpRightIcon className="size-4 group-hover:text-foreground" /></span>
                  <span className="mt-2 block font-display text-2xl font-semibold tabular-nums">{prefs.favorites.length}</span>
                </button>
              </section>
              {/* Filter Toolbar */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                  {[
                    { id: "free" as const, label: `Free (${freeCount})`, icon: TerminalIcon },
                    { id: "owned-paid" as const, label: `Unlocked (${ownedPaidCount})`, icon: ShieldCheckIcon },
                    { id: "all-paid" as const, label: `Premium (${paidCount})`, icon: SparklesIcon },
                    { id: "saved" as const, label: `Saved (${prefs.favorites.length})`, icon: null },
                  ].map((filter) => {
                    const Icon = filter.icon;
                    const active = libraryFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => switchFilter(filter.id)}
                        className={cn(
                          "h-10 px-2.5 sm:px-4 rounded-lg inline-flex items-center justify-center gap-2 text-xs font-medium border transition-colors cursor-pointer",
                          active
                            ? "bg-foreground text-background border-foreground"
                            : "bg-background text-foreground border-border hover:bg-muted/50"
                        )}
                      >
                        {Icon && <Icon className="w-4 h-4 shrink-0" />}
                        <span>{filter.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="relative w-full sm:w-64">
                    <SearchIcon className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      type="text"
                      aria-label="Search components"
                      placeholder="Search components…"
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
                      className="h-10 px-3 rounded-[8px] border border-border bg-background text-xs font-medium text-foreground focus:outline-none focus:border-foreground cursor-pointer"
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

              {/* Architectural Directory List */}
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
                        className="p-4 sm:px-6 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/25 transition-colors"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/components/${item.slug}`}
                              className="text-[15px] font-semibold text-foreground hover:text-indigo-500 transition-colors"
                            >
                              {item.title}
                            </Link>
                            <span className="font-mono text-[11px] text-muted-foreground">
                              · {item.type}
                            </span>
                            {item.isNew && (
                              <WorkspaceBadge tone="success">New</WorkspaceBadge>
                            )}
                            {item.isPremium ? (
                              isOwned ? (
                                <WorkspaceBadge tone="primary">Unlocked</WorkspaceBadge>
                              ) : (
                                <WorkspaceBadge tone="warning">
                                  <LockIcon className="w-3 h-3" />
                                  <span>Pro</span>
                                </WorkspaceBadge>
                              )
                            ) : (
                              <WorkspaceBadge>Free MIT</WorkspaceBadge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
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

                          {item.isPremium ? (
                            isOwned ? (
                              <PremiumSource key={item.slug} slug={item.slug} />
                            ) : (
                              <Link
                                href={`/checkout/${item.slug}`}
                                className="h-10 px-4 rounded-[8px] border border-border bg-background hover:bg-muted/50 inline-flex items-center gap-2 text-xs font-medium text-foreground transition-colors"
                              >
                                <span>View pricing</span>
                              </Link>
                            )
                          ) : (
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
                                {isCopied ? "Copied" : "Copy CLI"}
                              </span>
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
                <div className="p-10 sm:p-12 rounded-[12px] border border-dashed border-border bg-card/30 text-center space-y-4">
                  <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                    {libraryFilter === "owned-paid" && ownedPaidCount === 0
                      ? "Your premium library is empty. Browse premium components or explore the free collection."
                      : libraryFilter === "saved"
                      ? "You have no saved components yet. Click the sparkle button on any component to save it here."
                      : "No components match your current search."}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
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

          {/* ─── TOKENS TAB ─── */}
          {activeSection === "tokens" && (
            <motion.section
              key="tokens"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="space-y-6"
            >
              <WorkspaceSectionHeader
                title="Access tokens"
                description="Keep tokens private. Viewing or downloading source uses a single-use token."
              />
              {user.accessTokens ? (
                <AccessTokensPanel
                  tokens={user.accessTokens}
                  titleMap={componentTitleMap}
                />
              ) : (
                <WorkspaceAlert tone="danger">
                  Access tokens are temporarily unavailable. Refresh to retry. Your purchase is still recorded.
                </WorkspaceAlert>
              )}
            </motion.section>
          )}

          {/* ─── BILLING TAB ─── */}
          {activeSection === "billing" && (
            <motion.section
              key="billing"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="space-y-6"
            >
              <WorkspaceSectionHeader
                title="Billing & payments"
                description="Review your prepaid plan, payment history, and commercial licensing."
              />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                {user.testOrders !== undefined ? (
                  <TestHistory isTest={user.isTest} orders={user.testOrders} />
                ) : (
                  <div className="rounded-[12px] border border-border bg-card/40 p-6 sm:p-8 space-y-5">
                    <div className="flex items-start justify-between gap-4 pb-5 border-b border-border">
                      <div className="space-y-1">
                        <h2 className="font-display text-xl font-semibold text-foreground">
                          Your Plan
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          Prepaid passes never renew automatically.
                        </p>
                      </div>
                      <WorkspaceBadge tone={user.plan === "free" ? "neutral" : "primary"}>
                        {planLabel}
                      </WorkspaceBadge>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      View submitted purchase requests, payment instructions, and approval timelines on your orders page.
                    </p>
                    <Button
                      asChild
                      variant="solid"
                      color="default"
                      className="h-10 px-4 rounded-[8px] text-xs font-medium gap-2"
                    >
                      <Link href="/dashboard/orders">
                        <span>View order history</span>
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 rounded-[12px] border border-border bg-card/40 space-y-6 h-fit">
                <div className="flex items-center justify-between gap-3 pb-5 border-b border-border">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl font-semibold text-foreground">
                      Payment Method
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      One-time prepaid purchases only.
                    </p>
                  </div>
                  <CreditCardIcon className="w-5 h-5 text-muted-foreground shrink-0" />
                </div>

                <div className="p-4 rounded-[8px] border border-dashed border-border bg-background space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    No payment method saved
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <Link
                      href="/dashboard/orders"
                      className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                    >
                      Open payment instructions and order history
                    </Link>
                  </p>
                </div>

                <details className="divide-y divide-border text-xs">
                  <summary className="cursor-pointer py-2 text-sm font-medium">License details</summary>
                  <div className="py-3 flex items-center justify-between">
                    <span className="text-muted-foreground">Free MIT Registry</span>
                    <span className="font-mono text-foreground tabular-nums">
                      {freeCount} components
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between">
                    <span className="text-muted-foreground">Owned Pro Modules</span>
                    <span className="font-mono text-foreground tabular-nums">
                      {ownedPaidCount} / {paidCount}
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between">
                    <span className="text-muted-foreground">Commercial Projects</span>
                    <span className="font-mono text-foreground">Unlimited</span>
                  </div>
                </details>
              </div>
              </div>
            </motion.section>
          )}

          {/* ─── SETTINGS / PREFERENCES TAB ─── */}
          {activeSection === "preferences" && (
            <motion.section
              key="preferences"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="space-y-6"
            >
              <WorkspaceSectionHeader
                title="Settings"
                description="Customize your display name, CLI runner, accent color, theme, and password."
              />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-[12px] border border-border bg-card/40 space-y-6">
                <div className="pb-5 border-b border-border space-y-1">
                  <h2 className="font-display text-xl font-semibold text-foreground">
                    Developer Settings
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Update your display name, CLI runner, and default design tokens.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="pref-nickname"
                      className="block text-xs font-medium text-foreground"
                    >
                      Nickname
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
                        className="h-11 pl-10 rounded-[8px] bg-background"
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
                      className="h-11 rounded-[8px] bg-muted/40"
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
                            : "bg-background text-muted-foreground border-border hover:text-foreground hover:bg-muted/40"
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
                            : "bg-background text-muted-foreground border-border hover:text-foreground hover:bg-muted/40"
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
                <div className="pb-5 border-b border-border space-y-1">
                  <h2 className="font-display text-xl font-semibold text-foreground">
                    Appearance &amp; Security
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Theme polarity, password recovery, and session control.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 p-4 rounded-[8px] border border-border bg-background">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      Interface Theme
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
                    className="h-10 px-4 rounded-[8px] gap-2 text-xs font-medium shrink-0"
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
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      Password Reset
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Email a secure link to update your password.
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
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-foreground">Session</p>
                    <p className="text-xs text-muted-foreground">
                      Sign out of this browser session.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    color="default"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="h-10 px-4 rounded-[8px] text-xs font-medium border-destructive/40 dark:border-red-400/40 text-destructive dark:text-red-400 hover:bg-destructive/10 dark:hover:bg-red-500/10 shrink-0"
                  >
                    {signingOut ? "Signing out..." : "Log out"}
                  </Button>
                </div>
              </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </WorkspaceShell>
    </MotionConfig>
  );
}
