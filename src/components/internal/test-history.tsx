"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { WorkspaceAlert, WorkspaceBadge } from "./workspace-shell";
import type { TestOrder } from "@/lib/premium/test-orders";

function statusTone(
  status: string
): "neutral" | "primary" | "success" | "warning" | "danger" {
  if (status === "paid") return "success";
  if (status === "pending") return "warning";
  if (status === "refunded" || status === "failed") return "danger";
  return "neutral";
}

function RefreshOrder({ id }: { id: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function check() {
    setMessage("Checking…");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refresh", id }),
      });
      if (!res.ok) throw Error();
      const { status } = await res.json();
      setMessage(
        status === "processing"
          ? "Payment processing. Do not pay again."
          : status === "pending"
            ? "No captured payment yet."
            : "Updated"
      );
      router.refresh();
    } catch {
      setMessage("Couldn’t verify. Try again shortly.");
    }
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs">
      <Button
        type="button"
        variant="outline"
        color="default"
        size="sm"
        disabled={message === "Checking…"}
        onClick={check}
        className="h-8 px-3 rounded-[8px] text-[11px] font-medium"
      >
        {message === "Checking…" ? "Checking…" : "Check Razorpay"}
      </Button>
      {message && message !== "Checking…" && (
        <span role="status" className="text-muted-foreground">
          {message}
        </span>
      )}
    </div>
  );
}

export function TestHistory({
  orders,
  isTest,
}: {
  isTest?: boolean;
  orders: TestOrder[] | null;
}) {
  return (
    <section className="rounded-[12px] border border-border bg-card/40 p-6 sm:p-8 space-y-5">
      <div className="pb-5 border-b border-border flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {isTest ? "Test Payments" : "Payments"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isTest
              ? "Test access applies only to this sandbox."
              : "Yearly passes do not renew automatically."}
          </p>
        </div>
        {isTest && <WorkspaceBadge tone="warning">Sandbox</WorkspaceBadge>}
      </div>

      {!orders ? (
        <WorkspaceAlert tone="warning">
          History unavailable. Refresh before retrying a payment.
        </WorkspaceAlert>
      ) : !orders.length ? (
        <div className="rounded-[8px] border border-dashed border-border bg-background p-6 text-center">
          <p className="text-sm font-medium text-foreground">No orders yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Your payment history will appear here once you complete a purchase.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-[8px] border border-border bg-background overflow-hidden">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-wrap items-start justify-between gap-4 p-4 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium text-foreground">
                  {order.slug ?? "Yearly all-access"}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {order.created_at.slice(0, 10)} · {order.id.slice(0, 8)}
                </p>
                {["pending", "paid"].includes(order.status) && (
                  <RefreshOrder id={order.id} />
                )}
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <p className="font-mono text-sm font-medium tabular-nums text-foreground">
                  {(order.amount / 100).toLocaleString("en-IN", {
                    currency: "INR",
                    style: "currency",
                  })}
                </p>
                <WorkspaceBadge tone={statusTone(order.status)}>
                  {order.status}
                </WorkspaceBadge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
