import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Box,
  CreditCard,
  FileText,
  KeyRound,
  Settings2,
  ShieldCheck,
  User,
} from "lucide-react";
import { SignOutButton } from "@/app/account/sign-out-button";
import { cn } from "@/lib/utils";

export type WorkspaceTabId =
  | "library"
  | "tokens"
  | "billing"
  | "settings"
  | "orders"
  | "account"
  | "owner"
  | "reviews";

export interface WorkspaceTabDef {
  id: WorkspaceTabId;
  label: string;
  href: string;
  icon: "library" | "tokens" | "billing" | "settings" | "orders" | "account" | "owner" | "reviews";
}

export function getWorkspaceTabs(
  role?: "owner" | "admin" | "reviewer" | "viewer" | null
): WorkspaceTabDef[] {
  const base: WorkspaceTabDef[] = [
    { id: "library", label: "Library", href: "/dashboard", icon: "library" },
    { id: "tokens", label: "Tokens", href: "/dashboard?section=tokens", icon: "tokens" },
    { id: "billing", label: "Billing", href: "/dashboard?section=billing", icon: "billing" },
    { id: "settings", label: "Settings", href: "/dashboard?section=preferences", icon: "settings" },
    { id: "orders", label: "Orders", href: "/dashboard/orders", icon: "orders" },
    { id: "account", label: "Account", href: "/account", icon: "account" },
  ];

  if (role === "owner") {
    base.push({ id: "owner", label: "Owner", href: "/admin", icon: "owner" });
  }
  if (role) {
    base.push({ id: "reviews", label: "Reviews", href: "/admin/orders", icon: "reviews" });
  }
  return base;
}

function TabIcon({
  icon,
  className,
}: {
  icon: WorkspaceTabDef["icon"];
  className?: string;
}) {
  switch (icon) {
    case "library":
      return <Box className={className} />;
    case "tokens":
      return <KeyRound className={className} />;
    case "billing":
      return <CreditCard className={className} />;
    case "settings":
      return <Settings2 className={className} />;
    case "orders":
      return <FileText className={className} />;
    case "account":
      return <User className={className} />;
    case "owner":
    case "reviews":
      return <ShieldCheck className={className} />;
  }
}

/**
 * Shared architectural shell for Future UI authenticated workspace pages.
 * Keeps max-width and top header geometry identical across every tab.
 */
export function WorkspaceShell({
  children,
  className,
}: {
  children: React.ReactNode;
  maxWidth?: "wide" | "narrow";
  className?: string;
}) {
  return (
    <main className="relative min-h-[calc(100vh-64px)] w-full bg-background overflow-x-clip">
      <div
        className={cn(
          "relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-7 lg:px-10 pt-6 sm:pt-9 pb-24 space-y-7 sm:space-y-9",
          className
        )}
      >
        {children}
      </div>
    </main>
  );
}

/**
 * Fixed top header + uniform-size tab strip shared across every workspace screen.
 * Keeps heading, actions, and tab button coordinates identical so the user's eyes
 * never have to relocate when switching tabs.
 */
export function WorkspaceFrameHeader({
  activeTab,
  role,
  onTabSelect,
  badgeLabel,
  ordersBadge = 0,
  reviewsBadge = 0,
}: {
  activeTab: WorkspaceTabId;
  role?: "owner" | "admin" | "reviewer" | "viewer" | null;
  onTabSelect?: (id: WorkspaceTabId) => void;
  badgeLabel?: string;
  ordersBadge?: number;
  reviewsBadge?: number;
}) {
  const tabs = getWorkspaceTabs(role);
  const resolvedBadge =
    badgeLabel ?? (role ? role.charAt(0).toUpperCase() + role.slice(1) : "Member");

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9 text-indigo-600 dark:text-indigo-400">
            {[0, 5, 10].map((offset, i) => <path key={offset} transform={`translate(0 ${offset})`}
              d="M18 3 34 11 18 19 2 11Z" fill="currentColor" fillOpacity={0.95 - i * 0.32} />)}
          </svg>
          <h1 className="font-display text-xl font-semibold tracking-tight">Workspace</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{resolvedBadge}</span>
          </span>
          <Link
            href="/docs"
            className="h-10 px-3 rounded-lg hover:bg-muted/50 inline-flex items-center gap-2 text-xs font-medium text-foreground transition-colors"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Docs</span>
          </Link>
          <SignOutButton />
        </div>
      </header>

      {/* Wrap navigation on small screens so every section stays reachable */}
      <nav
        aria-label="Workspace navigation"
        className="rounded-2xl border border-border bg-muted/40 p-1.5"
      >
        <div className={cn("grid gap-1 lg:flex lg:items-center", tabs.length === 6 ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-3 sm:grid-cols-4")}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const count =
              tab.id === "orders"
                ? ordersBadge
                : tab.id === "reviews"
                  ? reviewsBadge
                  : 0;
            const isClientHandled =
              Boolean(onTabSelect) &&
              (tab.id === "library" ||
                tab.id === "tokens" ||
                tab.id === "billing" ||
                tab.id === "settings");

            const classes = cn(
              "relative min-h-11 min-w-0 flex-1 rounded-[10px] inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-500",
              isActive
                ? "bg-background text-foreground shadow-sm ring-1 ring-border [&>svg]:text-indigo-600 dark:[&>svg]:text-indigo-400"
                : "text-muted-foreground hover:text-foreground hover:bg-background/70"
            );

            const badge = count > 0 ? (
              <span
                aria-label={`${count} pending`}
                className={cn(
                  "absolute top-0 right-0 lg:static inline-flex min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full font-mono text-[10px] font-semibold leading-none tabular-nums",
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "bg-foreground text-background"
                )}
              >
                {count > 99 ? "99+" : count}
              </span>
            ) : null;

            if (isClientHandled && onTabSelect) {
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => onTabSelect(tab.id)}
                  className={classes}
                >
                  <TabIcon icon={tab.icon} className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {badge}
                </button>
              );
            }

            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={classes}
              >
                <TabIcon icon={tab.icon} className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {badge}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/**
 * Section sub-header rendered inside the active tab body (below the fixed tab bar).
 */
export function WorkspaceSectionHeader({
  title,
  description,
  actions,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div className="min-w-0 space-y-2">
        {typeof title === "string" ? (
          <h2 className="font-display text-[1.65rem] sm:text-[2rem] leading-tight font-semibold tracking-tight text-foreground break-words">
            {title}
          </h2>
        ) : (
          title
        )}
        {description && (
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
        {children}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * Consistent pill status badge with crisp light & dark mode contrast.
 */
export function WorkspaceBadge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  children: React.ReactNode;
  className?: string;
}) {
  const toneClass =
    tone === "primary"
      ? "border-primary/40 bg-primary/10 text-primary"
      : tone === "success"
        ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        : tone === "warning"
          ? "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300"
          : tone === "danger"
            ? "border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-400"
            : "border-border bg-muted/50 text-muted-foreground";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider leading-tight whitespace-nowrap",
        toneClass,
        className
      )}
    >
      {children}
    </span>
  );
}

/**
 * Consistent inline alert banner with guaranteed dark-mode legibility.
 */
export function WorkspaceAlert({
  tone = "danger",
  role = "alert",
  children,
  className,
}: {
  tone?: "danger" | "warning" | "success" | "info";
  role?: "alert" | "status";
  children: React.ReactNode;
  className?: string;
}) {
  const toneClass =
    tone === "success"
      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : tone === "warning"
        ? "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300"
        : tone === "info"
          ? "border-border bg-muted/40 text-foreground"
          : "border-destructive/40 dark:border-red-400/40 bg-destructive/10 dark:bg-red-500/10 text-destructive dark:text-red-400";

  return (
    <div
      role={role}
      className={cn(
        "rounded-[8px] border px-4 py-3 text-xs sm:text-sm leading-relaxed",
        toneClass,
        className
      )}
    >
      {children}
    </div>
  );
}
