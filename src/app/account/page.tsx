import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-ssr/server";
import { SignOutButton } from "./sign-out-button";
import {
  WorkspaceBadge,
  WorkspaceFrameHeader,
  WorkspaceSectionHeader,
  WorkspaceShell,
} from "@/components/internal/workspace-shell";
import { Button } from "@/components/ui/button";
import { staffRole } from "@/lib/premium/staff";
import { getWorkspaceNotifications } from "@/lib/premium/notifications";
import {
  ArrowUpRight,
  Box,
  FileText,
  KeyRound,
  Settings2,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account", robots: { index: false } };

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?reason=auth-required");

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const nickname =
    (typeof meta.nickname === "string" && meta.nickname.trim()) ||
    (typeof meta.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta.name === "string" && meta.name.trim()) ||
    "Builder";
  const role = await staffRole(user.id).catch(() => null);
  const notifications = await getWorkspaceNotifications(user.id, role);
  const initial = nickname.charAt(0).toUpperCase() || "B";

  const quickLinks = [
    {
      title: "Component Library",
      description: "Browse free MIT and unlocked Pro modules.",
      href: "/dashboard",
      icon: Box,
    },
    {
      title: "Access Tokens",
      description: "Reveal, copy, and manage CLI download tokens.",
      href: "/dashboard?section=tokens",
      icon: KeyRound,
    },
    {
      title: "Order History",
      description: "Track purchase requests and payment verification.",
      href: "/dashboard/orders",
      icon: FileText,
    },
    {
      title: "Workspace Settings",
      description: "Update nickname, CLI runner, accent, and theme.",
      href: "/dashboard?section=preferences",
      icon: Settings2,
    },
  ];

  return (
    <WorkspaceShell>
      <WorkspaceFrameHeader
        activeTab="account"
        role={role}
        ordersBadge={notifications.ordersActionCount}
        reviewsBadge={notifications.reviewsPendingCount}
      />

      <WorkspaceSectionHeader
        title="Account"
        description="Review your profile details, security shortcuts, and active session."
        actions={<SignOutButton tone="danger" label="Sign out" />}
      />

      {/* Profile Overview Card */}
      <section className="rounded-[12px] border border-border bg-card/40 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-4 min-w-0">
            <div
              aria-hidden="true"
              className="h-12 w-12 rounded-[10px] border border-border bg-foreground text-background flex items-center justify-center font-display text-lg font-semibold shrink-0"
            >
              {initial}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-semibold text-foreground truncate">
                  {nickname}
                </h2>
                <WorkspaceBadge tone={role ? "primary" : "neutral"}>
                  {role ? role : "Member"}
                </WorkspaceBadge>
              </div>
              <p className="font-mono text-xs text-muted-foreground break-all">
                {user.email}
              </p>
            </div>
          </div>

          <Button
            asChild
            variant="solid"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium gap-2 shrink-0"
          >
            <Link href="/dashboard?section=preferences">
              <Settings2 className="w-4 h-4" />
              <span>Edit settings</span>
            </Link>
          </Button>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-[8px] border border-border bg-background p-4 space-y-1">
            <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
              Account ID
            </dt>
            <dd className="font-mono text-xs text-foreground break-all">
              {user.id}
            </dd>
          </div>
          <div className="rounded-[8px] border border-border bg-background p-4 space-y-1">
            <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
              Authentication
            </dt>
            <dd className="text-xs font-medium text-foreground capitalize">
              {user.app_metadata?.provider || "Email"}
            </dd>
          </div>
        </dl>
      </section>

      {/* Quick Shortcuts */}
      <section className="space-y-3">
        <h2 className="font-mono-label text-[11px] uppercase tracking-widest text-muted-foreground">
          Quick Access
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-[12px] border border-border bg-card/40 hover:bg-muted/30 hover:border-foreground/25 p-5 flex items-start justify-between gap-4 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="h-10 w-10 rounded-[8px] border border-border bg-background flex items-center justify-center text-foreground shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="font-display text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0 mt-1" />
              </Link>
            );
          })}
        </div>
      </section>
    </WorkspaceShell>
  );
}
