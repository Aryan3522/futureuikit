"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Infinity as InfinityIcon,
  Layers,
  Mail,
  Printer,
  ReceiptText,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BILLING_EMAIL } from "@/lib/site-config";
import type { AccessTokenSummary } from "@/lib/premium/tokens";
import { OrderTokenCard } from "@/components/internal/access-tokens-panel";
import { SourceActions } from "./source-actions";
import {
  computeYearlyExpiry,
  formatINR,
  formatOrderRef,
  formatReceiptDate,
  formatReceiptDateTime,
} from "./format";

export interface VerifiedOrderReceipt {
  id: string;
  slug: string | null;
  productTitle: string;
  productCategory?: string;
  planId: "yearly" | null;
  amount: number;
  paidAt: string;
  createdAt: string;
  paymentId: string;
  providerOrder: string;
  customerEmail: string;
  customerName?: string;
  premiumCount: number;
  isTest?: boolean;
  accessToken?: AccessTokenSummary | null;
}

export function ConfirmationView({ order }: { order: VerifiedOrderReceipt }) {
  const [used, setUsed] = React.useState(false);
  const isYearly = order.planId === "yearly";
  const expiryDate = isYearly ? computeYearlyExpiry(order.paidAt) : null;
  const orderRef = formatOrderRef(order.id);
  const greetingName = order.customerName?.split(/\s+/)[0];

  useEffect(() => {
    toast.success("Payment successful", {
      id: `order-paid-${order.id}`,
      description: order.isTest
        ? "Test order verified — no real charge was made."
        : isYearly
          ? "Your yearly pass is now active."
          : `${order.productTitle} is now unlocked in your library.`,
    });
  }, [order.id, order.isTest, order.productTitle, isYearly]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full max-w-[680px] mx-auto space-y-6">
        {/* Sandbox notice strictly hidden in production */}
        {order.isTest && (
          <div
            role="status"
            className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-800 dark:text-amber-300 text-center"
          >
            Test confirmation · No real charge was made. Access applies only to this sandbox.
          </div>
        )}

        {/* Animated Success Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center space-y-4"
        >
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/[0.08]">
            <motion.svg
              viewBox="0 0 28 28"
              fill="none"
              className="h-8 w-8 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            >
              <motion.path
                d="M7.5 14.5L12 19L20.5 9.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  pathLength: { duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.15, delay: 0.1 },
                }}
              />
            </motion.svg>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-1 font-mono-label text-[11px] font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Payment verified</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              Payment successful
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
              {greetingName ? `Thank you, ${greetingName}. ` : "Thank you for your purchase. "}
              {isYearly
                ? `Your yearly pass is now active across the eligible premium library.`
                : `Your permanent access to ${order.productTitle} is now active.`}
            </p>
          </div>
        </motion.div>

        {/* Receipt Card */}
        <motion.section
          aria-label="Order receipt"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-border bg-card overflow-hidden"
        >
          {/* Product / Plan Summary Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-7 bg-muted/20 border-b border-border/70">
            <div className="flex items-start gap-4 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-primary">
                {isYearly ? (
                  <Layers className="h-5 w-5" />
                ) : (
                  <Sparkles className="h-5 w-5" />
                )}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-semibold tracking-tight text-foreground truncate">
                    {order.productTitle}
                  </h2>
                  <Badge
                    variant="secondary"
                    color="indigo"
                    spacing="2x"
                    className="font-mono-label text-[10px]"
                  >
                    {isYearly ? "Yearly Pass" : "Premium"}
                  </Badge>
                </div>
                <p className="font-mono text-xs text-muted-foreground truncate">
                  {isYearly
                    ? `${order.premiumCount} active premium components`
                    : `components/ui/${order.slug}.tsx`}
                </p>
              </div>
            </div>

            <div className="sm:text-right shrink-0">
              <div className="font-display text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatINR(order.amount)}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Paid · INR
              </div>
            </div>
          </div>

          {/* Receipt Metadata Grid */}
          <div className="p-6 sm:p-7 space-y-5">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div className="space-y-1">
                <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                  Order reference
                </dt>
                <dd className="font-mono text-xs font-medium text-foreground select-text">
                  {orderRef}
                </dd>
              </div>

              <div className="space-y-1">
                <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                  Payment reference
                </dt>
                <dd className="font-mono text-xs text-foreground break-all select-text">
                  {order.paymentId}
                </dd>
              </div>

              <div className="space-y-1">
                <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                  Payment date
                </dt>
                <dd className="text-sm text-foreground tabular-nums">
                  {formatReceiptDateTime(order.paidAt)}
                </dd>
              </div>

              <div className="space-y-1">
                <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                  Customer account
                </dt>
                <dd className="text-sm text-foreground break-all select-text">
                  {order.customerEmail}
                </dd>
              </div>

              <div className="space-y-1">
                <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                  Access duration
                </dt>
                <dd className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                  {isYearly ? (
                    <>
                      <CalendarClock className="h-4 w-4 text-primary shrink-0" />
                      <span>1 year (no auto-renewal)</span>
                    </>
                  ) : (
                    <>
                      <InfinityIcon className="h-4 w-4 text-primary shrink-0" />
                      <span>Permanent access</span>
                    </>
                  )}
                </dd>
              </div>

              {isYearly && expiryDate ? (
                <div className="space-y-1">
                  <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                    Access valid until
                  </dt>
                  <dd className="text-sm font-medium text-foreground tabular-nums">
                    {formatReceiptDate(expiryDate.toISOString())} (UTC)
                  </dd>
                </div>
              ) : (
                <div className="space-y-1">
                  <dt className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                    Billed by
                  </dt>
                  <dd className="text-sm text-foreground">MendSpire · Razorpay</dd>
                </div>
              )}
            </dl>

            {/* Yearly pass catalog callout */}
            {isYearly && (
              <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4 flex items-start gap-3">
                <Layers className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You can now view and download source code for all{" "}
                  <strong className="font-medium text-foreground">
                    {order.premiumCount} active premium components
                  </strong>{" "}
                  directly from your library. This is a one-time payment and will not automatically renew.
                </p>
              </div>
            )}

            {/* Access / Download Token */}
            {order.accessToken ? (
              <OrderTokenCard
                key={used ? "used" : order.accessToken.id}
                token={used ? { ...order.accessToken, status: "used", downloadsUsed: 1, remainingDownloads: 0 } : order.accessToken}
                componentTitle={isYearly ? undefined : order.productTitle}
              />
            ) : (
              <p role="status">Token unavailable. Check Dashboard → Tokens before requesting source.</p>
            )}

            {/* Primary Actions */}
            <div className="pt-4 border-t border-dashed border-border space-y-3 print:hidden">
              {!isYearly && order.slug ? (
                <>
                  <SourceActions key={order.slug} slug={order.slug} layout="row" onSingleUsed={() => setUsed(true)} />
                  <Button
                    asChild
                    variant="outline"
                    color="default"
                    size="md"
                    className="w-full h-11 rounded-xl font-medium"
                  >
                    <Link href="/dashboard">
                      <span>Open My Library</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Button
                    asChild
                    variant="solid"
                    color="default"
                    size="md"
                    className="flex-1 h-11 rounded-xl font-medium"
                  >
                    <Link href="/dashboard">
                      <span>Open My Library</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    color="default"
                    size="md"
                    className="flex-1 h-11 rounded-xl font-medium"
                  >
                    <Link href="/components">
                      <span>Explore Premium Catalog</span>
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* Secondary Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-muted-foreground print:hidden"
        >
          <Link
            href="/dashboard?section=billing"
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <ReceiptText className="h-3.5 w-3.5" />
            <span>View payment details</span>
          </Link>
          <Link
            href="/components"
            className="hover:text-foreground transition-colors"
          >
            Explore more components
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print receipt</span>
          </button>
          <a
            href={`mailto:${BILLING_EMAIL}?subject=${encodeURIComponent(`Order support · ${orderRef}`)}`}
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Contact support</span>
          </a>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
