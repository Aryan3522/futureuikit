import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { purchasesEnabled, manualEnabled, live, orderMode } from "@/lib/premium/mode";
import { checkoutUser } from "@/lib/premium/checkout-user";
import { offers } from "@/lib/premium/checkout";
import { library, premiumAdmin } from "@/lib/premium/has-access";
import { isPremiumSlug } from "@/lib/site-config";
import { componentsList } from "@/data/component-library-data";
import { getRegistryStats } from "@/lib/registry-stats";
import { SessionSync } from "../session-sync";
import { SourceActions } from "@/components/checkout/source-actions";
import { ManualCheckout } from "@/components/checkout/manual-checkout";
import { Checkout } from "./checkout";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  const { slug } = await params;
  const yearlySelected = (await searchParams).plan === "yearly";
  if (!isPremiumSlug(slug)) notFound();

  const user = await checkoutUser(slug, yearlySelected);
  if (!user) {
    return (
      <main
        className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16"
        role="alert"
      >
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center space-y-3">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Sign-in verification unavailable
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Please retry shortly. No payment was started.
          </p>
        </div>
      </main>
    );
  }

  const componentMeta = componentsList.find((item) => item.slug === slug);
  const title = componentMeta?.title ?? slug;
  const category = componentMeta?.type ?? "Components";
  const description =
    componentMeta?.description ??
    `Production-ready source code for ${title}, crafted for React 19, Next.js, and Tailwind CSS 4.`;
  const details = componentMeta?.details ?? [];
  const { premiumCount } = getRegistryStats();

  const access = await library(user.id).catch(() => null);
  const owned = Boolean(access?.some((item) => item.slug === slug));
  const enabled = purchasesEnabled(user.id);
  const prices =
    enabled && access
      ? await offers(user.id, slug, access).catch(() => null)
      : null;

  // Read-only lookup of user's latest orders for status-aware UI (no mutation).
  const mode = orderMode();
  const { data: recentOrders } = await premiumAdmin()
    .from("checkout_orders")
    .select("id,slug,plan_id,status,created_at,provider_order")
    .eq("user_id", user.id)
    .eq("mode", mode)
    .order("created_at", { ascending: false })
    .limit(20);

  const matchingOrders = (recentOrders ?? []).filter(
    (order) => order.slug === slug || order.plan_id === "yearly"
  );
  const paidOrderId =
    matchingOrders.find((order) => order.status === "paid" && order.provider_order)?.id ?? null;
  const pendingOrderId =
    matchingOrders.find((order) => order.status === "pending" && order.provider_order)?.id ?? null;
  const previousRefunded = Boolean(
    !owned &&
      matchingOrders.length > 0 &&
      matchingOrders[0].status === "refunded"
  );

  // Access check failed
  if (!access) {
    return (
      <main className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16">
        <SessionSync account={user.id} />
        <div
          role="alert"
          className="max-w-md rounded-2xl border border-border bg-card p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Unable to verify access
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We couldn’t verify your current ownership status. Please refresh before continuing so you aren’t charged twice.
          </p>
          <Button asChild variant="outline" size="md" className="w-full rounded-xl">
            <Link href="/dashboard">Open my library</Link>
          </Button>
        </div>
      </main>
    );
  }

  // New purchases temporarily unavailable (existing owners retain full access!)
  if (!enabled && !owned) {
    return (
      <main className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16">
        <SessionSync account={user.id} />
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Purchases temporarily unavailable
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            New purchases are currently paused. Existing orders and remaining deliveries are available in your dashboard.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button asChild variant="solid" size="md" className="w-full rounded-xl">
              <Link href="/dashboard">Open my library</Link>
            </Button>
            <Button asChild variant="outline" size="md" className="w-full rounded-xl">
              <Link href={`/components/${slug}`}>
                <ArrowLeft className="h-4 w-4" />
                <span>Back to preview</span>
              </Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  // Existing owner when purchases are disabled — retain full source access!
  if (owned && (!enabled || (manualEnabled() && !prices?.yearly))) {
    return (
      <main className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16">
        <SessionSync account={user.id} />
        <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="font-mono-label text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Owned component
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your verified access remains active. Single purchases include one source delivery.
            </p>
          </div>
          <SourceActions slug={slug} layout="row" />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/60 text-xs">
            <Link href="/dashboard" className="font-medium underline underline-offset-4">
              Open my library
            </Link>
            <Link href={`/components/${slug}`} className="text-muted-foreground hover:text-foreground">
              Back to preview
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Pricing fetch failed for non-owner
  if (!prices && !owned) {
    return (
      <main className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16">
        <SessionSync account={user.id} />
        <div
          role="alert"
          className="max-w-md rounded-2xl border border-border bg-card p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Pricing temporarily unavailable
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            No payment was started. Please refresh in a moment to view current pricing.
          </p>
          <Button asChild variant="outline" size="md" className="w-full rounded-xl">
            <Link href="/checkout">View available components</Link>
          </Button>
        </div>
      </main>
    );
  }

  const singlePrice = prices?.single ?? 0;
  const singleUsdPrice = prices?.singleUsd ?? 0;
  const yearlyPrice = prices?.yearly ?? 0;
  const yearlyUsdPrice = prices?.yearlyUsd ?? 0;

  // Component not active/available and not owned
  if (!owned && !prices?.simulated && singlePrice === 0 && yearlyPrice === 0) {
    return (
      <main className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16">
        <SessionSync account={user.id} />
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Not available for purchase
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This component is not currently available for checkout.
          </p>
          <Button asChild variant="solid" size="md" className="w-full rounded-xl">
            <Link href="/checkout">See available components</Link>
          </Button>
        </div>
      </main>
    );
  }

  if (manualEnabled()) {
    const pending = await premiumAdmin().from("checkout_orders").select("id,slug,plan_id")
      .eq("user_id", user.id).eq("mode", "manual").eq("status", "pending");
    const existing = pending.data?.find(row => row.slug === slug || row.plan_id === "yearly");
    return (
      <main className="relative flex min-h-[calc(100dvh-var(--chrome-height))] items-center overflow-x-clip px-5 py-10 sm:px-8 sm:py-16">
        <SessionSync account={user.id} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_38%,rgba(99,102,241,0.07),transparent_52%)]" />
        <div className="relative mx-auto w-full max-w-[1080px]">
          <div className="mb-8 flex items-center justify-between gap-4 border-b border-border pb-5 sm:mb-12">
            <Link href={`/components/${slug}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
              <ArrowLeft className="size-4" /> Back to preview
            </Link>
            <span className="text-sm font-medium tracking-tight">Future UI <span className="mx-2 text-muted-foreground/50">/</span> Checkout</span>
          </div>
          {pending.error ? (
            <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm">
              We couldn’t check your orders. Refresh this page before paying.
            </p>
          ) : existing ? (
            <section className="mx-auto max-w-md space-y-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9">
              <p className="text-sm font-medium text-muted-foreground">{existing.plan_id === "yearly" ? "Yearly access" : title}</p>
              <h1 className="font-display text-3xl font-semibold tracking-tight">You have an open order</h1>
              <p className="text-sm leading-6 text-muted-foreground">Continue payment or check verification status. If you’ve already paid, don’t pay again.</p>
              <Button asChild variant="solid" color="default" className="h-12 w-full rounded-xl">
                <Link href={"/dashboard/orders?q=" + existing.id}>View payment status</Link>
              </Button>
            </section>
          ) : (
            <ManualCheckout
              key={slug + singlePrice + ":" + yearlyPrice}
              account={user.id}
              email={user.email ?? ""}
              slug={slug}
              title={title}
              single={singlePrice}
              singleUsd={singleUsdPrice}
              yearly={yearlyPrice}
              yearlyUsd={yearlyUsdPrice}
              yearlySelected={yearlySelected}
              premiumCount={premiumCount}
              description={description}
              details={details}
              owned={owned}
              pendingOrder={Boolean(pendingOrderId)}
            />
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100dvh-var(--chrome-height))] w-full flex flex-col justify-center">
      <SessionSync account={user.id} />
      <Checkout
        test={!live()}
        account={user.id}
        userEmail={user.email ?? ""}
        slug={slug}
        title={title}
        category={category}
        description={description}
        details={details}
        single={singlePrice}
        singleUsd={singleUsdPrice}
        yearly={yearlyPrice}
        yearlyUsd={yearlyUsdPrice}
        yearlySelected={yearlySelected}
        owned={owned}
        premiumCount={premiumCount}
        previousRefunded={previousRefunded}
        pendingOrderId={pendingOrderId}
        paidOrderId={paidOrderId}
      />
    </main>
  );
}
