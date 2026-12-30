import { staffRole } from "@/lib/premium/staff";
import { checkoutEnabled, live } from "@/lib/premium/mode";
import { testHistory } from "@/lib/premium/checkout";
import { library } from "@/lib/premium/has-access";
import { listUserTokens } from "@/lib/premium/tokens";
import { getWorkspaceNotifications } from "@/lib/premium/notifications";
import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-ssr/server";
import { componentsList } from "@/data/component-library-data";
import { isPremiumSlug } from "@/lib/site-config";
import {
  DashboardClient,
  type DashboardComponentItem,
  type DashboardSection,
  type DashboardUserSummary,
} from "@/components/internal/dashboard-client";
import { WorkspaceAlert } from "@/components/internal/workspace-shell";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ section?: string }>;
}) {
  let user = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    user = null;
  }

  if (!user) {
    redirect("/login?reason=auth-required");
  }

  const resolvedParams = (await searchParams) ?? {};
  const rawSection = resolvedParams.section;
  const initialSection: DashboardSection =
    rawSection === "billing" || rawSection === "preferences" || rawSection === "tokens"
      ? rawSection
      : "components";

  const items: DashboardComponentItem[] = componentsList.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    type: item.type,
    description: item.description,
    isNew: item.isNew,
    isPremium: isPremiumSlug(item.slug),
  }));

  const paidCount = items.filter((i) => i.isPremium).length;
  const freeCount = items.length - paidCount;

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawPrefs = (meta.preferences ?? {}) as Record<string, unknown>;

  const access = await library(user.id).catch(() => null);
  const accessTokens = await listUserTokens(user.id).catch(() => null);
  const kind = access?.[0]?.plan_kind;
  const plan = kind === "monthly" || kind === "yearly" || kind === "lifetime_bundle" ? kind : "free";
  const ownedSlugs = access?.map(row => row.slug) ?? [];

  const favorites = Array.isArray(rawPrefs.favorites)
    ? rawPrefs.favorites.filter((s): s is string => typeof s === "string")
    : [];

  const staff = await staffRole(user.id);
  const notifications = await getWorkspaceNotifications(user.id, staff);

  const userSummary: DashboardUserSummary = {
    staff,
    ordersBadge: notifications.ordersActionCount,
    reviewsBadge: notifications.reviewsPendingCount,
    id: user.id,
    email: user.email ?? "",
    displayName:
      (typeof meta.nickname === "string" && meta.nickname.trim()) ||
      (typeof meta.full_name === "string" && meta.full_name.trim()) ||
      (typeof meta.name === "string" && meta.name.trim()) ||
      "Builder",
    plan,
    ownedSlugs,
    accessTokens,
    isTest: !live(),
    testOrders: checkoutEnabled(user.id) ? await testHistory(user.id).catch(() => null) : undefined,
    preferences: {
      autopay: Boolean(rawPrefs.autopay ?? false),
      billingCycle:
        rawPrefs.billingCycle === "yearly" ? "yearly" : "monthly",
      currency: rawPrefs.currency === "INR" ? "INR" : "USD",
      invoiceEmails:
        typeof rawPrefs.invoiceEmails === "boolean"
          ? rawPrefs.invoiceEmails
          : true,
      billingEmail:
        typeof rawPrefs.billingEmail === "string" ? rawPrefs.billingEmail : "",
      taxId: typeof rawPrefs.taxId === "string" ? rawPrefs.taxId : "",
      packageManager:
        rawPrefs.packageManager === "pnpm" ||
        rawPrefs.packageManager === "yarn" ||
        rawPrefs.packageManager === "bun"
          ? rawPrefs.packageManager
          : "npm",
      defaultColor:
        typeof rawPrefs.defaultColor === "string"
          ? rawPrefs.defaultColor
          : "default",
      favorites,
    },
  };

  return (
    <DashboardClient
      user={userSummary}
      items={items}
      freeCount={freeCount}
      paidCount={paidCount}
      initialSection={initialSection}
      accessWarning={
        !access ? (
          <WorkspaceAlert tone="danger">
            Paid access could not be loaded. Refresh this page before purchasing.
          </WorkspaceAlert>
        ) : undefined
      }
    />
  );
}
