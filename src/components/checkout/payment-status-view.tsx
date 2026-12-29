"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  WifiOff,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type CheckoutFlowState =
  | "loading"
  | "ready"
  | "opening"
  | "processing"
  | "verifying"
  | "success"
  | "pending"
  | "failed"
  | "cancelled"
  | "expired"
  | "unavailable"
  | "already_purchased"
  | "refunded";

interface StateConfig {
  icon: LucideIcon;
  spin?: boolean;
  tone: "neutral" | "info" | "success" | "warning" | "error";
  title: string;
  description: string;
}

const STATE_CONFIG: Partial<Record<CheckoutFlowState, StateConfig>> = {
  loading: {
    icon: Loader2,
    spin: true,
    tone: "neutral",
    title: "Preparing secure checkout",
    description: "Connecting to Razorpay payment gateway…",
  },
  opening: {
    icon: Lock,
    tone: "info",
    title: "Opening payment gateway",
    description: "Complete your payment in the Razorpay window.",
  },
  processing: {
    icon: Loader2,
    spin: true,
    tone: "info",
    title: "Processing payment",
    description: "Your payment is being authorized. Please do not pay again.",
  },
  verifying: {
    icon: Loader2,
    spin: true,
    tone: "info",
    title: "Verifying payment",
    description: "Confirming your transaction with our server…",
  },
  success: {
    icon: CheckCircle2,
    tone: "success",
    title: "Payment verified",
    description: "Redirecting to your confirmation receipt…",
  },
  pending: {
    icon: Clock,
    tone: "warning",
    title: "Confirmation pending",
    description:
      "We are awaiting final confirmation from Razorpay. Do not pay again — check status below or review your billing history.",
  },
  failed: {
    icon: XCircle,
    tone: "error",
    title: "Payment could not start",
    description:
      "No charge was completed from this screen. Refresh to confirm current pricing and access before trying again.",
  },
  cancelled: {
    icon: AlertCircle,
    tone: "neutral",
    title: "Checkout closed",
    description:
      "No new payment was confirmed here. If you completed a payment inside the gateway, check your payment status before retrying.",
  },
  expired: {
    icon: ShieldAlert,
    tone: "warning",
    title: "Session expired",
    description: "Please sign in again to continue with your selected plan.",
  },
  unavailable: {
    icon: WifiOff,
    tone: "error",
    title: "Payment service unavailable",
    description:
      "The payment gateway could not load. Check your connection and refresh the page to retry.",
  },
  already_purchased: {
    icon: CheckCircle2,
    tone: "success",
    title: "Already in your library",
    description: "Your account already has active access to this component.",
  },
  refunded: {
    icon: RotateCcw,
    tone: "neutral",
    title: "Previous purchase refunded",
    description:
      "Access from a refunded order has been revoked in accordance with our refund policy.",
  },
};

const TONE_CLASSES: Record<StateConfig["tone"], string> = {
  neutral: "border-border/80 bg-muted/30 text-foreground",
  info: "border-primary/25 bg-primary/[0.05] text-foreground",
  success:
    "border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-900 dark:text-emerald-200",
  warning:
    "border-amber-500/30 bg-amber-500/[0.06] text-amber-900 dark:text-amber-200",
  error:
    "border-destructive/30 bg-destructive/[0.06] text-foreground",
};

const ICON_CLASSES: Record<StateConfig["tone"], string> = {
  neutral: "text-muted-foreground",
  info: "text-primary",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  error: "text-destructive",
};

export function PaymentStatusView({
  state,
  onCheckStatus,
  checkingStatus = false,
  loginHref,
  className,
}: {
  state: CheckoutFlowState;
  onCheckStatus?: () => void;
  checkingStatus?: boolean;
  loginHref?: string;
  className?: string;
}) {
  const config = STATE_CONFIG[state];

  return (
    <AnimatePresence mode="wait" initial={false}>
      {config && (
        <motion.div
          key={state}
          role={state === "failed" || state === "unavailable" ? "alert" : "status"}
          aria-live="polite"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "rounded-xl border p-4 text-sm space-y-2.5",
            TONE_CLASSES[config.tone],
            className
          )}
        >
          <div className="flex items-start gap-3">
            <config.icon
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                ICON_CLASSES[config.tone],
                config.spin && "animate-spin"
              )}
              aria-hidden="true"
            />
            <div className="space-y-1 min-w-0">
              <p className="font-medium leading-snug">{config.title}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {config.description}
              </p>
            </div>
          </div>

          {(state === "pending" || state === "processing") && onCheckStatus && (
            <div className="flex flex-wrap items-center gap-3 pl-7">
              <button
                type="button"
                onClick={onCheckStatus}
                disabled={checkingStatus}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary disabled:opacity-50 cursor-pointer transition-colors"
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", checkingStatus && "animate-spin")}
                />
                <span>{checkingStatus ? "Checking status…" : "Check payment status"}</span>
              </button>
              <Link
                href="/dashboard?section=billing"
                className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                View billing history
              </Link>
            </div>
          )}

          {state === "cancelled" && (
            <div className="pl-7">
              <Link
                href="/dashboard?section=billing"
                className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                Check billing history
              </Link>
            </div>
          )}

          {state === "expired" && loginHref && (
            <div className="pl-7">
              <Link
                href={loginHref}
                className="text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
              >
                Sign in again →
              </Link>
            </div>
          )}

          {(state === "unavailable" || state === "failed") && (
            <div className="pl-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary cursor-pointer transition-colors"
              >
                Refresh page
              </button>
              <Link
                href="/dashboard?section=billing"
                className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
              >
                Check payments
              </Link>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
