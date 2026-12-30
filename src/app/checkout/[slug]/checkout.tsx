"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkoutLogin } from "@/lib/premium/return-path";
import { cn } from "@/lib/utils";
import { formatINR, formatUSD } from "@/components/checkout/format";
import {
  PlanSelector,
  type DisplayCurrency,
  type PurchaseKind,
} from "@/components/checkout/plan-selector";
import {
  PaymentStatusView,
  type CheckoutFlowState,
} from "@/components/checkout/payment-status-view";
import { ProductPreviewCard } from "@/components/checkout/product-preview-card";
import { SourceActions } from "@/components/checkout/source-actions";

type Gateway = new (options: Record<string, unknown>) => { open(): void };
type GatewayResult = { razorpay_payment_id: string; razorpay_signature: string };

async function postCheckout(body: object) {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 401) throw new Error("Session expired");
  if (res.status === 403 || res.status === 503) throw new Error("Service unavailable");
  if (!res.ok) throw new Error("Checkout failed");
  return res.json();
}

export interface CheckoutClientProps {
  test: boolean;
  account: string;
  userEmail: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  details: string[];
  single: number;
  singleUsd?: number;
  yearly: number;
  yearlyUsd?: number;
  yearlySelected: boolean;
  owned: boolean;
  premiumCount: number;
  previousRefunded?: boolean;
  pendingOrderId?: string | null;
  paidOrderId?: string | null;
}

export function Checkout({
  test,
  account,
  userEmail,
  slug,
  title,
  category,
  description,
  details,
  single,
  singleUsd = 0,
  yearly,
  yearlyUsd = 0,
  yearlySelected,
  owned,
  premiumCount,
  previousRefunded = false,
  pendingOrderId = null,
  paidOrderId = null,
}: CheckoutClientProps) {
  const router = useRouter();
  const hasPurchasableOption = single > 0 || yearly > 0;
  const [kind, setKind] = useState<PurchaseKind>(
    single > 0 && !(yearlySelected && yearly > 0) ? "single" : "yearly"
  );
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>("INR");
  const [state, setState] = useState<CheckoutFlowState>(
    pendingOrderId ? "pending" : hasPurchasableOption ? "loading" : "already_purchased"
  );
  const [activeOrderId, setActiveOrderId] = useState<string | null>(pendingOrderId);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const submittingRef = useRef(false);

  const amount = kind === "single" ? single : yearly;
  const usdAmount = kind === "single" ? singleUsd : yearlyUsd;
  const hasUsd = usdAmount > 0;
  const showUsdPrimary = displayCurrency === "USD";
  const totalLabel = showUsdPrimary ? (hasUsd ? formatUSD(usdAmount) : "Unavailable") : formatINR(amount);
  const busy =
    ["loading", "opening", "processing", "verifying", "success", "pending"].includes(state);
  const isPayable = !showUsdPrimary && hasPurchasableOption && amount > 0 && !busy;

  async function handleCheckStatus() {
    if (!activeOrderId || checkingStatus) return;
    setCheckingStatus(true);
    try {
      const res = await postCheckout({ action: "refresh", id: activeOrderId });
      if (res.status === "paid") {
        setState("success");
        toast.success("Payment verified", {
          id: `checkout-${activeOrderId}`,
          description: "Redirecting to your confirmation receipt…",
        });
        router.push(`/checkout/confirmation/${activeOrderId}`);
        return;
      }
      if (res.status === "refunded") {
        setState("refunded");
        toast.info("Purchase refunded", {
          id: `checkout-${activeOrderId}`,
          description: "Access from this refunded order has been revoked.",
        });
        setActiveOrderId(null);
        router.refresh();
        return;
      }
      if (res.status === "processing") {
        setState("processing");
        toast.info("Payment processing", {
          id: `checkout-${activeOrderId}`,
          description: "Your payment is being authorized. Please do not pay again.",
        });
      } else {
        setState("pending");
        toast.warning("Still awaiting confirmation", {
          id: `checkout-${activeOrderId}`,
          description: "We have not received final confirmation from Razorpay yet.",
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message === "Session expired") {
        setState("expired");
        toast.error("Session expired", {
          description: "Please sign in again to check your payment status.",
        });
      } else {
        setState("pending");
        toast.error("Could not check payment status", {
          description: "Please try again shortly.",
        });
      }
    } finally {
      setCheckingStatus(false);
    }
  }

  async function handlePay() {
    if (submittingRef.current || !isPayable) return;
    submittingRef.current = true;
    setState("opening");

    try {
      const Gateway = (window as Window & { Razorpay?: Gateway }).Razorpay;
      if (!Gateway) {
        setState("unavailable");
        toast.error("Payment service unavailable", {
          description: "Could not load Razorpay. Check your connection and refresh.",
        });
        submittingRef.current = false;
        return;
      }

      const { id, status, ...options } = await postCheckout({
        account,
        slug,
        kind,
        currency: displayCurrency,
        amount,
      });

      if (id) setActiveOrderId(id);

      if (status === "processing") {
        setState("processing");
        toast.info("Payment processing", {
          id: id ? `checkout-${id}` : "checkout-payment",
          description: "Your payment is being authorized. Please do not pay again.",
        });
        submittingRef.current = false;
        return;
      }
      if (status === "paid" && id) {
        setState("success");
        toast.success("Payment verified", {
          id: `checkout-${id}`,
          description: "Redirecting to your confirmation receipt…",
        });
        router.push(`/checkout/confirmation/${id}`);
        return;
      }
      if (status) {
        window.location.reload();
        return;
      }

      const rzp = new Gateway({
        ...options,
        name: "MendSpire",
        description: `Future UI · ${kind === "single" ? title : "Yearly Premium Access"}`,
        prefill: userEmail ? { email: userEmail } : undefined,
        theme: {
          color: "#4F46E5",
          backdrop_color: "rgba(5, 5, 7, 0.72)",
        },
        modal: {
          ondismiss: () => {
            submittingRef.current = false;
            setState((current) => {
              if (current === "opening") {
                toast("Checkout closed", {
                  description: "No new payment was confirmed.",
                });
                return "cancelled";
              }
              return current;
            });
          },
        },
        handler: async ({ razorpay_payment_id, razorpay_signature }: GatewayResult) => {
          setState("verifying");
          const verifyToastId = toast.loading("Verifying payment…", {
            id: id ? `checkout-${id}` : "checkout-payment",
            description: "Confirming your transaction with our server.",
          });
          try {
            const result = await postCheckout({
              action: "verify",
              id,
              razorpay_payment_id,
              razorpay_signature,
            });
            if (result.status === "paid") {
              setState("success");
              toast.success("Payment successful", {
                id: verifyToastId,
                description: "Redirecting to your confirmation receipt…",
              });
              router.push(`/checkout/confirmation/${id}`);
              return;
            }
            if (result.status === "refunded") {
              setState("refunded");
              toast.info("Purchase refunded", {
                id: verifyToastId,
                description: "Access from this order has been revoked.",
              });
              submittingRef.current = false;
              return;
            }
          } catch {
            // Webhook delivery can still complete the order safely.
          }
          submittingRef.current = false;
          setState("pending");
          toast.warning("Confirmation pending", {
            id: verifyToastId,
            description: "Awaiting final confirmation from Razorpay. Do not pay again.",
          });
        },
      });

      rzp.open();
    } catch (error) {
      submittingRef.current = false;
      if (error instanceof Error && error.message === "Session expired") {
        setState("expired");
        toast.error("Session expired", {
          description: "Please sign in again to continue.",
        });
        window.location.replace(checkoutLogin(slug, kind === "yearly"));
        return;
      }
      if (error instanceof Error && error.message === "Service unavailable") {
        setState("unavailable");
        toast.error("Payment service unavailable", {
          description: "Please check your connection and try again shortly.",
        });
        return;
      }
      setState("failed");
      toast.error("Payment could not start", {
        description: "No charge was completed. Please retry.",
      });
    }
  }

  function buttonLabel() {
    if (showUsdPrimary) return "USD payments unavailable";
    switch (state) {
      case "loading":
        return "Preparing checkout…";
      case "opening":
        return "Opening Razorpay…";
      case "processing":
        return "Processing payment…";
      case "verifying":
        return "Verifying payment…";
      case "success":
        return "Verified — redirecting…";
      case "pending":
        return "Awaiting confirmation";
      default:
        return `${test ? "Test pay" : "Pay"} ${formatINR(amount)}`;
    }
  }

  const showSpinner = ["loading", "opening", "processing", "verifying"].includes(state);

  return (
    <MotionConfig reducedMotion="user">
      {hasPurchasableOption && (
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          onReady={() =>
            setState((current) => (current === "loading" ? "ready" : current))
          }
          onError={() =>
            setState((current) => (current === "loading" ? "unavailable" : current))
          }
        />
      )}

      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-10 pb-28 lg:py-14">
        {/* Top Back Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 flex flex-wrap items-center justify-between gap-4"
        >
          <Link
            href={`/components/${slug}`}
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
            <span>Back to preview</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
            <Lock className="h-3.5 w-3.5 text-primary" />
            <span>Secure checkout</span>
          </span>
        </motion.div>

        {/* Main Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN — Product & Purchase Options */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-8 min-w-0"
          >
            <header className="space-y-2.5">
              <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Future UI · Checkout
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-[1.12]">
                {owned && !hasPurchasableOption
                  ? `You own ${title}`
                  : `Complete your purchase`}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                {owned && !hasPurchasableOption
                  ? "Your account has verified access. View or download the full source package anytime from your library."
                  : "Get instant, verified access to production-ready React 19 source code delivered directly inside your Future UI account."}
              </p>
            </header>

            {/* Sandbox indicator strictly suppressed in production */}
            {test && hasPurchasableOption && (
              <div
                role="status"
                className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-800 dark:text-amber-300"
              >
                Test checkout · No real charge. Access is limited to this sandbox environment.
              </div>
            )}

            {/* Refunded previous order note (when not currently owned) */}
            {!owned && previousRefunded && state !== "refunded" && (
              <PaymentStatusView state="refunded" />
            )}

            {/* Component Showcase Card */}
            <ProductPreviewCard
              slug={slug}
              title={title}
              category={category}
              description={description}
              details={details}
            />

            {/* Already owned callout (if user owns single component and can optionally upgrade to yearly) */}
            {owned && (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="space-y-1">
                    <h2 className="font-display text-base font-semibold text-foreground">
                      Active access verified
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      You already have access to <strong className="font-medium text-foreground">{title}</strong>.
                      {hasPurchasableOption
                        ? " You can still upgrade to the Yearly Premium Pass below to unlock the full active catalog."
                        : " Open the source below or manage your purchases in your library."}
                    </p>
                  </div>
                </div>
                <SourceActions slug={slug} layout="row" />
                {paidOrderId && (
                  <Link
                    href={`/checkout/confirmation/${paidOrderId}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                  >
                    <span>View confirmation receipt</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}

            {/* Plan Selection */}
            {hasPurchasableOption && (
              <PlanSelector
                selected={kind}
                onSelect={setKind}
                single={single}
                singleUsd={singleUsd}
                yearly={yearly}
                yearlyUsd={yearlyUsd}
                displayCurrency={displayCurrency}
                componentTitle={title}
                premiumCount={premiumCount}
                disabled={busy}
              />
            )}
          </motion.div>

          {/* RIGHT COLUMN — Sticky Order Summary & Payment */}
          <motion.aside
            aria-label="Order summary"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 lg:sticky lg:top-[calc(var(--header-height)+2rem)] space-y-4 min-w-0"
          >
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              {/* Summary Header */}
              <div className="px-6 py-5 border-b border-border/70 bg-muted/20 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold tracking-tight text-foreground">
                    Order summary
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Verified server-side pricing · No automatic renewal
                  </p>
                </div>
                {(singleUsd > 0 || yearlyUsd > 0) && (
                  <div
                    role="group"
                    aria-label="Display currency"
                    className="inline-flex items-center rounded-[6px] border border-border bg-background p-0.5 text-[11px] font-mono shrink-0"
                  >
                    {(["INR", "USD"] as const).map((code) => {
                      const active = displayCurrency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          disabled={busy}
                          onClick={() => setDisplayCurrency(code)}
                          aria-pressed={active}
                          className={`px-2 py-0.5 rounded-[4px] transition-colors cursor-pointer ${
                            active
                              ? "bg-foreground text-background font-semibold"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {code === "INR" ? "INR ₹" : "USD $"}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="p-6 space-y-5">
                {hasPurchasableOption ? (
                  <>
                    {/* Selected Item Row */}
                    <div className="flex items-start justify-between gap-4 text-sm">
                      <div className="space-y-1 min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {kind === "single" ? title : "Yearly Premium Access"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {kind === "single"
                            ? "Individual · Permanent access"
                            : `Full catalog (${premiumCount} active) · 1 year`}
                        </p>
                      </div>
                      <span className="font-mono text-sm tabular-nums text-foreground shrink-0">
                        {totalLabel}
                      </span>
                    </div>

                    {/* Customer & Billing Details */}
                    <dl className="space-y-2.5 pt-4 border-t border-border/60 text-xs">
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted-foreground">Account</dt>
                        <dd className="font-mono text-foreground truncate max-w-[220px] select-text">
                          {userEmail}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted-foreground">Billing type</dt>
                        <dd className="text-foreground">One-time payment</dd>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted-foreground">Settlement currency</dt>
                        <dd className="font-mono text-foreground">
                          {displayCurrency}
                        </dd>
                      </div>
                    </dl>

                    {/* Prominent Total */}
                    <div className="flex items-baseline justify-between gap-4 pt-4 border-t border-dashed border-border">
                      <span className="text-sm font-medium text-foreground">
                        Total due today
                      </span>
                      <div className="relative text-right min-w-[110px]">
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={`${kind}-${amount}-${displayCurrency}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.16, ease: "easeOut" }}
                            className="block font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight tabular-nums text-foreground"
                          >
                            {totalLabel}
                          </motion.span>
                        </AnimatePresence>
                        {showUsdPrimary && (
                          <span className="block text-xs text-muted-foreground">Choose INR to pay with this checkout.</span>
                        )}
                      </div>
                    </div>

                    {/* Desktop Primary CTA */}
                    <Button
                      type="button"
                      variant="solid"
                      color="default"
                      size="lg"
                      disabled={!isPayable}
                      onClick={handlePay}
                      className={cn(
                        "w-full h-12 rounded-xl text-sm font-medium transition-transform active:scale-[0.985] cursor-pointer",
                        state === "success" && "bg-emerald-600 text-white hover:bg-emerald-600"
                      )}
                    >
                      {showSpinner ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : state === "success" ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                      <span className="tabular-nums">{buttonLabel()}</span>
                    </Button>

                    {/* Live Payment Status Feedback */}
                    {state !== "ready" && (
                      <PaymentStatusView
                        state={state}
                        onCheckStatus={activeOrderId ? handleCheckStatus : undefined}
                        checkingStatus={checkingStatus}
                        loginHref={checkoutLogin(slug, kind === "yearly")}
                      />
                    )}

                    {/* Security & Razorpay Attribution */}
                    <div className="pt-4 border-t border-border/60 space-y-3 text-xs text-muted-foreground">
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          Payments are processed securely via{" "}
                          <strong className="font-medium text-foreground">Razorpay</strong>.
                          Future UI is owned and billed by{" "}
                          <strong className="font-medium text-foreground">MendSpire</strong>.
                        </p>
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        Public previews are free. Opening or downloading premium source is recorded and affects eligibility for voluntary accidental-purchase refunds.
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
                        <Link
                          href="/refunds"
                          className="underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                          Refund policy
                        </Link>
                        <Link
                          href="/terms"
                          className="underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                          Terms
                        </Link>
                        <Link
                          href="/privacy"
                          className="underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                          Privacy
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Account</span>
                      <span className="font-mono text-xs text-foreground truncate max-w-[200px]">
                        {userEmail}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Access status</span>
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-medium text-xs">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    </div>
                    <Button
                      asChild
                      variant="solid"
                      color="default"
                      size="md"
                      className="w-full h-11 rounded-xl font-medium"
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
                      className="w-full h-11 rounded-xl font-medium"
                    >
                      <Link href="/dashboard?section=billing">
                        View payment history
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Payment Bar */}
      {hasPurchasableOption && (
        <div
          className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center justify-between gap-4 max-w-[600px] mx-auto">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground truncate">
                {kind === "single" ? "Individual" : "Yearly pass"} ·{" "}
                {displayCurrency}
              </p>
              <p className="font-display text-lg font-semibold tabular-nums text-foreground leading-tight">
                {totalLabel}
              </p>
            </div>
            <Button
              type="button"
              variant="solid"
              color="default"
              size="md"
              disabled={!isPayable}
              onClick={handlePay}
              className="h-11 px-6 rounded-xl text-sm font-medium shrink-0 cursor-pointer"
            >
              {showSpinner ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>{buttonLabel()}</span>
            </Button>
          </div>
        </div>
      )}
    </MotionConfig>
  );
}
