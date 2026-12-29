"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, Clock, RefreshCw, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BILLING_EMAIL } from "@/lib/site-config";
import { formatINR, formatOrderRef } from "./format";

export function OrderStatusPageClient({
  orderId,
  status,
  productTitle,
  slug,
  isYearly,
  amount,
}: {
  orderId: string;
  status: "pending" | "refunded" | "failed";
  productTitle: string;
  slug: string | null;
  isYearly: boolean;
  amount: number;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");
  const retryHref = slug
    ? `/checkout/${slug}${isYearly ? "?plan=yearly" : ""}`
    : "/checkout";

  async function checkStatus() {
    if (checking) return;
    setChecking(true);
    setMessage("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refresh", id: orderId }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.status === "paid" || data.status === "refunded") {
        if (data.status === "paid") {
          toast.success("Payment verified", {
            description: "Your order is confirmed.",
          });
        } else {
          toast.info("Order refunded", {
            description: "License access has been revoked.",
          });
        }
        router.refresh();
        return;
      }
      const statusMsg =
        data.status === "processing"
          ? "Payment is currently processing. Do not pay again."
          : "No captured payment yet. We’ll update this page once Razorpay confirms.";
      setMessage(statusMsg);
      if (data.status === "processing") {
        toast.info("Payment processing", { description: statusMsg });
      } else {
        toast.warning("Still awaiting confirmation", { description: statusMsg });
      }
    } catch {
      const errMsg = "Could not check payment status right now. Please try again shortly.";
      setMessage(errMsg);
      toast.error("Status check failed", { description: errMsg });
    } finally {
      setChecking(false);
    }
  }

  const config =
    status === "pending"
      ? {
          icon: Clock,
          badge: "Awaiting confirmation",
          title: "Payment confirmation pending",
          description:
            "We have not yet received final confirmation for this order. If you completed payment, do not pay again.",
          tone: "border-amber-500/30 bg-amber-500/[0.08] text-amber-600 dark:text-amber-400",
        }
      : status === "refunded"
      ? {
          icon: RotateCcw,
          badge: "Refunded",
          title: "Purchase refunded",
          description:
            "This order has been refunded in full and its license access has been revoked in accordance with our cancellation and refund policy.",
          tone: "border-border bg-muted/40 text-muted-foreground",
        }
      : {
          icon: XCircle,
          badge: "Not completed",
          title: "Payment was not completed",
          description:
            "No verified payment was captured for this order. You can return to checkout to start a fresh attempt.",
          tone: "border-destructive/30 bg-destructive/[0.08] text-destructive",
        };

  const Icon = config.icon;

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full max-w-[560px] mx-auto space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full border ${config.tone}`}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
              {config.badge} · {formatOrderRef(orderId)}
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
              {config.title}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
              {config.description}
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-border bg-card p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-border/60">
            <div className="min-w-0">
              <p className="font-medium text-foreground truncate">{productTitle}</p>
              <p className="font-mono text-xs text-muted-foreground">
                Order {formatOrderRef(orderId)}
              </p>
            </div>
            <p className="font-display text-lg font-semibold tabular-nums text-foreground shrink-0">
              {formatINR(amount)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {status === "pending" && (
              <Button
                type="button"
                variant="solid"
                color="default"
                size="md"
                onClick={checkStatus}
                disabled={checking}
                className="flex-1 h-11 rounded-xl font-medium cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 ${checking ? "animate-spin" : ""}`}
                />
                <span>{checking ? "Checking…" : "Check payment status"}</span>
              </Button>
            )}

            {(status === "failed" || status === "refunded") && (
              <Button
                asChild
                variant="solid"
                color="default"
                size="md"
                className="flex-1 h-11 rounded-xl font-medium"
              >
                <Link href={retryHref}>
                  <ArrowLeft className="h-4 w-4" />
                  <span>Return to checkout</span>
                </Link>
              </Button>
            )}

            <Button
              asChild
              variant="outline"
              color="default"
              size="md"
              className="flex-1 h-11 rounded-xl font-medium"
            >
              <Link href="/dashboard?section=billing">View billing history</Link>
            </Button>
          </div>

          {message && (
            <p role="status" className="text-xs text-muted-foreground text-center">
              {message}
            </p>
          )}
        </section>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <Link href="/refunds" className="hover:text-foreground transition-colors">
            Refund policy
          </Link>
          <a
            href={`mailto:${BILLING_EMAIL}?subject=${encodeURIComponent(`Order support · ${formatOrderRef(orderId)}`)}`}
            className="hover:text-foreground transition-colors"
          >
            Contact support
          </a>
        </div>
      </div>
    </MotionConfig>
  );
}
