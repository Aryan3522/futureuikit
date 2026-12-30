import { UpiPayment } from "./upi-payment";
import Link from "next/link";
import { SessionSync } from "@/app/checkout/session-sync";
import { Button } from "@/components/ui/button";
import {
  WorkspaceAlert,
  WorkspaceBadge,
  WorkspaceFrameHeader,
  WorkspaceSectionHeader,
  WorkspaceShell,
} from "@/components/internal/workspace-shell";
import { componentsList } from "@/data/component-library-data";
import { staffRole, canManage, type StaffRole } from "@/lib/premium/staff";
import {
  manualOrders,
  orderStates,
  orderUser,
  paymentUrl,
  upiPattern,
  type ManualOrder,
} from "@/lib/premium/manual";
import { cancelOwnOrder, updateOrder } from "@/app/dashboard/orders/actions";
import { getOrderStateCounts, getWorkspaceNotifications } from "@/lib/premium/notifications";
import { CopyTextButton } from "./copy-text-button";
import { computeYearlyExpiry, formatINR } from "./format";
import {
  ArrowUpRight,
  BookOpen,
  KeyRound,
} from "lucide-react";

const field =
  "block h-10 w-full min-w-0 rounded-[8px] border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:border-foreground transition-colors";
const link =
  "text-foreground underline underline-offset-4 hover:text-primary transition-colors";
const errors: Record<string, string> = {
  payer: "Return to checkout and enter your own UPI ID and bank name.",
  recipient: "UPI payments are unavailable. No order was placed.",
  request:
    "We couldn't create your request. No payment was taken. Please try again later.",
  open: "You already have an open order or active access. Review your orders and library before paying.",
  price:
    "Pricing or ownership changed. Return to checkout to review your options.",
  access: "You do not have permission to perform this action on this order.",
  confirm: "Please tick the confirmation checkbox before submitting.",
  method:
    "Provide a valid Razorpay link (https://rzp.io/rzp/..., /i/..., or /l/...) or configure MANUAL_UPI_ID on the server.",
  delivery:
    "Payment instructions cannot be published because source delivery is not ready for this component or catalog.",
  payment:
    "Enter the exact INR amount, a valid payment/refund reference (pay_... for Razorpay link or 12-digit UTR for UPI), and a valid past IST timestamp.",
  duplicate:
    "That payment link or reference is already attached to another order.",
  transition:
    "This order status changed or the transition is invalid. Refresh before retrying.",
  cancel:
    "Confirm cancellation first. Only unpaid requests (Requested or Ready for payment) can be cancelled.",
};

const stamp = (value: string) =>
  new Date(value).toISOString().slice(0, 16).replace("T", " ") + " UTC";

function stateTone(
  state: string
): "neutral" | "primary" | "success" | "warning" | "danger" {
  if (state === "approved") return "success";
  if (state === "awaiting_payment" || state === "verification_pending")
    return "warning";
  if (state === "rejected" || state === "cancelled" || state === "expired" || state === "refunded")
    return "danger";
  if (state === "requested") return "primary";
  return "neutral";
}

function Identity({ item, actor }: { item: ManualOrder; actor: string }) {
  return (
    <>
      <input type="hidden" name="actor" value={actor} />
      <input type="hidden" name="id" value={item.order_id} />
      <input type="hidden" name="expected" value={item.state} />
    </>
  );
}

function Review({
  item,
  actor,
  role,
}: {
  item: ManualOrder;
  actor: string;
  role: StaffRole | null;
}) {
  const { state, checkout_orders: order } = item;
  const self = order.user_id === actor;

  if (!role || role === "viewer") {
    return (
      <p className="text-xs text-muted-foreground">
        Read-only access — viewers cannot publish instructions, approve payments, close orders, or issue refunds.
      </p>
    );
  }

  if (self) {
    return (
      <p className="text-xs text-muted-foreground">
        Self-review is blocked. Another admin or owner must manage your personal order.
      </p>
    );
  }

  const canPublish = state === "requested" && canManage(role, "awaiting_payment");
  const canApprove =
    (state === "awaiting_payment" || state === "verification_pending") &&
    canManage(role, "approved");
  const canRefund = state === "approved" && canManage(role, "refunded");
  const canClose =
    ["requested", "awaiting_payment", "verification_pending"].includes(state) &&
    canManage(role, "cancelled");

  if (!canPublish && !canApprove && !canRefund && !canClose) {
    return (
      <p className="text-xs text-muted-foreground">
        No further action is available for this order.
      </p>
    );
  }

  const exactAmount = (order.amount / 100).toFixed(2);
  const upiConfigured = upiPattern.test(process.env.MANUAL_UPI_ID?.trim() ?? "");

  return (
    <div className="space-y-4">
      {canPublish && (
        <form
          action={updateOrder}
          className="space-y-3 rounded-[8px] border border-border bg-background p-4"
        >
          <Identity item={item} actor={actor} />
          <input type="hidden" name="action" value="awaiting_payment" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">
              Step 1 · Publish payment instructions
            </p>
            <p className="text-[11px] text-muted-foreground">
              Choose a unique Razorpay payment link or the configured server UPI ID.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-foreground">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="method"
                value="url"
                defaultChecked
                className="accent-foreground"
              />
              <span>Razorpay link</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="method"
                value="upi"
                disabled={!upiConfigured}
                className="accent-foreground"
              />
              <span className={!upiConfigured ? "text-muted-foreground" : ""}>
                Server UPI ID {!upiConfigured && "(not set)"}
              </span>
            </label>
          </div>
          <input
            name="url"
            type="url"
            pattern="https://rzp\.io/(rzp|i|l)/[a-zA-Z0-9_-]{3,100}"
            defaultValue={item.payment_url ?? ""}
            aria-label="Razorpay payment link"
            placeholder="https://rzp.io/rzp/..."
            className={field}
          />
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground cursor-pointer">
            <input
              required
              type="checkbox"
              name="confirmed"
              value="yes"
              className="mt-0.5 accent-foreground"
            />
            <span>
              I verified the order amount ({formatINR(order.amount)}) and want to send these payment instructions.
            </span>
          </label>
          <Button
            type="submit"
            variant="solid"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium"
          >
            Publish payment instructions
          </Button>
        </form>
      )}

      {canApprove && (
        <form
          action={updateOrder}
          className="space-y-3 rounded-[8px] border border-border bg-background p-4"
        >
          <Identity item={item} actor={actor} />
          <input type="hidden" name="action" value="approved" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">
              Verify payment &amp; grant access
            </p>
            <p className="text-[11px] text-muted-foreground">
              {item.upi_id
                ? "Enter the 12-digit UPI UTR from your bank statement."
                : "Enter the Razorpay payment ID (pay_...) from your Razorpay dashboard."}
            </p>
          </div>
          <input
            required
            name="reference"
            maxLength={100}
            aria-label="Payment reference"
            placeholder={item.upi_id ? "12-digit UTR number" : "pay_..."}
            className={field}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Exact amount (INR)
              </label>
              <input
                required
                name="amount"
                inputMode="decimal"
                defaultValue={exactAmount}
                aria-label="Exact captured amount in INR"
                className={field}
              />
            </div>
            <div className="space-y-1">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Payment time (IST)
              </label>
              <input
                required
                type="datetime-local"
                name="paidAt"
                aria-label="Payment time in IST"
                className={field}
              />
            </div>
          </div>
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground cursor-pointer">
            <input
              required
              type="checkbox"
              name="confirmed"
              value="yes"
              className="mt-0.5 accent-foreground"
            />
            <span>
              I verified the exact captured amount ({formatINR(order.amount)}) in the provider dashboard for this user and order.
            </span>
          </label>
          <Button
            type="submit"
            variant="solid"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium"
          >
            Confirm payment &amp; grant access
          </Button>
        </form>
      )}

      {canRefund && (
        <form
          action={updateOrder}
          className="space-y-3 rounded-[8px] border border-border bg-background p-4"
        >
          <Identity item={item} actor={actor} />
          <input type="hidden" name="action" value="refunded" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-foreground">
              Record refund &amp; revoke access
            </p>
            <p className="text-[11px] text-muted-foreground">
              Revokes all issued access tokens for this order immediately.
            </p>
          </div>
          <input
            required
            name="reference"
            pattern="[a-zA-Z0-9_-]{6,100}"
            maxLength={100}
            aria-label="Refund reference"
            placeholder="Provider refund reference"
            className={field}
          />
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground cursor-pointer">
            <input
              required
              type="checkbox"
              name="confirmed"
              value="yes"
              className="mt-0.5 accent-foreground"
            />
            <span>
              I confirmed this refund in the provider dashboard and understand access will be revoked.
            </span>
          </label>
          <Button
            type="submit"
            variant="outline"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium border-destructive/40 dark:border-red-400/40 text-destructive dark:text-red-400 hover:bg-destructive/10 dark:hover:bg-red-500/10"
          >
            Record refund &amp; revoke access
          </Button>
        </form>
      )}

      {canClose && (
        <details className="rounded-[8px] border border-border bg-background/60 p-4">
          <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
            Close unpaid request
          </summary>
          <form action={updateOrder} className="mt-4 space-y-3">
            <Identity item={item} actor={actor} />
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground cursor-pointer">
              <input
                required
                type="checkbox"
                name="confirmed"
                value="yes"
                className="mt-0.5 accent-foreground"
              />
              <span>
                I verified no payment was received and cancelled any active link.
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              {["rejected", "cancelled", "expired"].map((value) => (
                <Button
                  key={value}
                  type="submit"
                  variant="outline"
                  color="default"
                  name="action"
                  value={value}
                  className="h-9 px-3 rounded-[8px] text-xs font-medium"
                >
                  Mark {value}
                </Button>
              ))}
            </div>
          </form>
        </details>
      )}
    </div>
  );
}

function CancelUnpaid({ item, actor }: { item: ManualOrder; actor: string }) {
  return (
      <details className="rounded-lg border border-border bg-background px-4 py-3">
        <summary className="cursor-pointer text-xs font-medium text-destructive">
          Cancel unpaid order
        </summary>
        <form action={cancelOwnOrder} className="mt-3 space-y-3">
          <Identity item={item} actor={actor} />
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground cursor-pointer">
            <input
              required
              type="checkbox"
              name="confirmed"
              value="yes"
              className="mt-0.5 accent-foreground"
            />
            <span>I have not paid and want to cancel this request.</span>
          </label>
          <Button
            type="submit"
            variant="outline"
            color="default"
            className="h-9 px-3 rounded-[8px] text-xs font-medium border-destructive/40 dark:border-red-400/40 text-destructive dark:text-red-400 hover:bg-destructive/10 dark:hover:bg-red-500/10"
          >
            Cancel request
          </Button>
        </form>
      </details>
  );
}

function NextStep({
  item,
  actor,
  now,
}: {
  item: ManualOrder;
  actor: string;
  now: number;
}) {
  const { state, checkout_orders: order } = item;
  if (state === "requested")
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Your order has been received. Return here for payment instructions. No
          payment is due yet.
        </p>
        <details className="rounded-[8px] border border-border bg-background/60 p-4">
          <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
            Cancel this request
          </summary>
          <form action={cancelOwnOrder} className="mt-3 space-y-3">
            <Identity item={item} actor={actor} />
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground cursor-pointer">
              <input
                required
                type="checkbox"
                name="confirmed"
                value="yes"
                className="mt-0.5 accent-foreground"
              />
              <span>I want to cancel this unpaid purchase request.</span>
            </label>
            <Button
              type="submit"
              variant="outline"
              color="default"
              className="h-9 px-3 rounded-[8px] text-xs font-medium border-destructive/40 dark:border-red-400/40 text-destructive dark:text-red-400 hover:bg-destructive/10 dark:hover:bg-red-500/10"
            >
              Cancel request
            </Button>
          </form>
        </details>
      </div>
    );
  if (state === "verification_pending")
    return (
      <p className="text-sm text-muted-foreground leading-relaxed">
        Your payment is awaiting verification. Please do not pay again. Your
        access will appear here after approval.
      </p>
    );
  if (state === "approved") {
    const end =
      !order.slug && order.paid_at ? computeYearlyExpiry(order.paid_at) : null;
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {end
            ? (end.getTime() <= now ? "Pass expired " : "Pass valid until ") +
              stamp(end.toISOString())
            : "One source delivery included. Viewing or downloading uses it. Save the JSON before leaving."}
        </p>
        {order.paid_at && order.payment_id && (
          <details className="rounded-xl border border-border bg-background p-4">
            <summary className="cursor-pointer text-sm font-medium">Payment receipt</summary>
            <dl className="mt-4 grid gap-3 text-sm">
              {[
                ["Item", order.slug ? componentsList.find(c => c.slug === order.slug)?.title ?? order.slug : "Yearly all-access pass"],
                ["Amount paid", formatINR(order.amount)],
                ["Paid on", stamp(order.paid_at)],
                ["Method", item.upi_id ? "UPI" : "Razorpay Link"],
                ["Payment reference", order.payment_id],
                ["Order ID", item.order_id],
                ["Account", item.email],
              ].map(([label,value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="break-all font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
        <div className="flex flex-wrap gap-2.5">
          <Button
            asChild
            variant="solid"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium gap-2"
          >
            <Link
              href={
                order.slug
                  ? "/components/" + order.slug + "#source-code"
                  : "/dashboard"
              }
            >
              <span>Open library</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium gap-2"
          >
            <Link href="/dashboard?section=tokens">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Token status</span>
            </Link>
          </Button>
        </div>
      </div>
    );
  }
  if (state !== "awaiting_payment")
    return (
      <p className="text-sm text-muted-foreground leading-relaxed">
        This order is closed. No further payment is due.
      </p>
    );
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Pay the exact amount once. After payment, request verification here. We
        check the provider records before granting access.
      </p>
      {item.payment_url && paymentUrl.test(item.payment_url) ? (
        <Button
          asChild
          variant="solid"
          color="default"
          className="h-10 px-4 rounded-[8px] text-xs font-medium gap-2"
        >
          <a href={item.payment_url} target="_blank" rel="noopener noreferrer">
            <span>Pay {formatINR(order.amount)} with Razorpay</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </Button>
      ) : (
        item.upi_id && (
          <div className="rounded-[8px] border border-border bg-background p-4 space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Pay by UPI ({formatINR(order.amount)})
            </p>
            <UpiPayment recipient={item.upi_id} payee={item.upi_id.toLowerCase() === process.env.MANUAL_UPI_ID?.trim().toLowerCase() ? "Aryan" : "Future UI"}
              amount={order.amount} id={item.order_id} until={item.priority_until} serverNow={now} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="font-mono text-sm font-medium text-foreground break-all select-text">
                {item.upi_id}
              </code>
              <CopyTextButton
                value={item.upi_id}
                label="Copy UPI ID"
                copiedLabel="Copied UPI"
                toastTitle="UPI ID copied"
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Include your order reference in the payment note.
            </p>
          </div>
        )
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        <form action={updateOrder}>
          <Identity item={item} actor={actor} />
          <Button
            variant="outline"
            color="default"
            name="action"
            value="review"
            type="submit"
            className="h-10 px-4 rounded-[8px] text-xs font-medium"
          >
            I’ve paid · Request verification
          </Button>
        </form>
      </div>
      <CancelUnpaid item={item} actor={actor} />
    </div>
  );
}

export type OrderParams = Promise<{
  q?: string;
  page?: string;
  state?: string;
  error?: string;
  receipt?: string;
}>;

export async function OrderHistory({
  admin,
  searchParams,
}: {
  admin: boolean;
  searchParams: OrderParams;
}) {
  const user = await orderUser(admin);
  const role = await staffRole(user.id);
  const params = await searchParams;
  const search = String(params.q ?? "").trim().slice(0, 254);
  const page = Math.max(
    0,
    Math.min(50000, parseInt(String(params.page), 10) || 0)
  );
  const state = String(params.state ?? "");
  const rows = await manualOrders(admin, search, page, state);
  const [notifications, counts] = await Promise.all([
    getWorkspaceNotifications(user.id, role),
    admin ? getOrderStateCounts() : Promise.resolve(null),
  ]);
  const now = new Date().getTime();
  const payment = !admin && rows?.find(item => item.order_id === search && item.state === "awaiting_payment");
  if (payment) return (
    <WorkspaceShell>
      <SessionSync account={user.id} />
      <section className="mx-auto max-w-lg space-y-4 rounded-xl border border-border bg-card p-5 sm:p-8">
        <Link href="/dashboard/orders" className="text-xs underline">All orders</Link>
        <h1 className="text-2xl font-semibold">Pay {formatINR(payment.checkout_orders.amount)}</h1>
        <p className="text-sm">{payment.checkout_orders.slug ?? "Yearly all-access"} · {payment.bank_name}</p>
        {params.error && Object.hasOwn(errors, params.error) && <WorkspaceAlert tone="danger">{errors[params.error]}</WorkspaceAlert>}
        <NextStep item={payment} actor={user.id} now={now} />
        <p className="break-all text-xs text-muted-foreground">Order {payment.order_id}</p>
      </section>
    </WorkspaceShell>
  );
  const base = admin ? "/admin/orders" : "/dashboard/orders";
  const href = (n: number) =>
    base + "?" + new URLSearchParams({ q: search, page: String(n), state });

  return (
    <WorkspaceShell>
      <SessionSync account={user.id} />

      <WorkspaceFrameHeader
        activeTab={admin ? "reviews" : "orders"}
        role={role}
        ordersBadge={notifications.ordersActionCount}
        reviewsBadge={notifications.reviewsPendingCount}
      />

      <WorkspaceSectionHeader
        title={admin ? "Payment review" : "My orders"}
        description={
          admin
            ? "Check the provider record before confirming a payment or refund."
            : "Track purchase requests, payment instructions, and approval timelines."
        }
        actions={
          <>
            <Button
              asChild
              variant="outline"
              color="default"
              className="h-10 px-4 rounded-[8px] text-xs font-medium gap-2"
            >
              <Link href="/refunds">
                <BookOpen className="w-4 h-4" />
                <span>Refund policy</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              color="default"
              className="h-10 px-4 rounded-[8px] text-xs font-medium"
            >
              <Link href={base}>All requests</Link>
            </Button>
          </>
        }
      />

      {!admin && notifications.ordersActionCount > 0 && (
        <WorkspaceAlert role="status" tone="warning">
          Payment instructions are ready for {notifications.ordersActionCount}{" "}
          {notifications.ordersActionCount === 1 ? "order" : "orders"}. Complete payment and submit verification below.
        </WorkspaceAlert>
      )}

      {admin && counts && (
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border overflow-hidden rounded-[12px] border border-border bg-card/40">
          {[
            { key: "requested", label: "New requests", value: counts.requested },
            { key: "awaiting_payment", label: "Ready for payment", value: counts.awaiting_payment },
            { key: "verification_pending", label: "Awaiting verification", value: counts.verification_pending },
            { key: "approved", label: "Access granted", value: counts.approved },
          ].map((stat) => (
            <Link
              key={stat.key}
              href={`/admin/orders?state=${stat.key}`}
              className="p-4 sm:p-5 space-y-1 transition-colors hover:bg-muted/30"
            >
              <span className="font-mono-label text-[10px] uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </span>
              <p className="font-display text-2xl font-semibold tabular-nums text-foreground">
                {stat.value}
              </p>
            </Link>
          ))}
        </div>
      )}

      {admin && (
        <form className="flex flex-col sm:flex-row gap-2.5 rounded-[12px] border border-border bg-card/40 p-4">
          <input
            aria-label="Search by reference or email"
            name="q"
            placeholder="Order reference or email"
            defaultValue={search}
            className={field + " flex-1"}
          />
          <select
            aria-label="Status"
            name="state"
            defaultValue={state}
            className={field + " sm:w-56 cursor-pointer"}
          >
            <option value="">All statuses</option>
            {Object.entries(orderStates).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            variant="solid"
            color="default"
            className="h-10 px-5 rounded-[8px] text-xs font-medium shrink-0"
          >
            Search
          </Button>
        </form>
      )}

      {params.error && Object.hasOwn(errors, params.error) && (
        <WorkspaceAlert tone="danger">{errors[params.error]}</WorkspaceAlert>
      )}

      {admin && params.receipt && (
        <WorkspaceAlert
          role="status"
          tone={params.receipt === "sent" ? "success" : "warning"}
        >
          {params.receipt === "sent"
            ? "Payment approved. The email provider accepted the receipt."
            : params.receipt === "already_approved"
              ? "This order was already approved. No duplicate receipt was sent."
            : params.receipt === "unconfirmed"
              ? "Could not verify the recorded payment and access grant. Check the order before following up."
            : params.receipt === "not_configured"
              ? "Receipt email is not configured. The customer can view their receipt in My orders."
              : "Payment approved and access granted, but the receipt email could not be delivered right now. You can follow up manually via support email."}
        </WorkspaceAlert>
      )}

      {!rows ? (
        <WorkspaceAlert tone="warning">
          Orders are temporarily unavailable. Please refresh before trying again.
        </WorkspaceAlert>
      ) : !rows.length ? (
        <div className="rounded-[12px] border border-dashed border-border bg-card/30 p-10 sm:p-12 text-center space-y-4">
          <p className="text-sm font-medium text-foreground">
            No matching requests
          </p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
            {admin
              ? "Try clearing your search or selecting a different status filter."
              : "When you request a Pro component or yearly pass, it will appear here with payment status and access links."}
          </p>
          <div className="pt-1">
            <Button
              asChild
              variant="outline"
              color="default"
              className="h-10 px-4 rounded-[8px] text-xs font-medium"
            >
              <Link href={admin ? base : "/components"}>
                {admin ? "Clear filters" : "Browse components"}
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.slice(0, 20).map((item) => {
            const order = item.checkout_orders;
            const title =
              componentsList.find((c) => c.slug === item.product)?.title ??
              item.product;
            return (
              <article
                key={item.order_id}
                className="overflow-hidden rounded-[12px] border border-border bg-card/40 text-sm"
              >
                <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-5 sm:px-6">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-lg sm:text-xl font-semibold text-foreground">
                        {order.slug ? title : "Yearly premium pass"}
                      </h2>
                      <WorkspaceBadge tone={stateTone(item.state)}>
                        {orderStates[item.state]}
                      </WorkspaceBadge>
                    </div>
                    <p className="break-words text-xs text-muted-foreground">
                      {admin && <>{item.email} · </>}{order.paid_at ? "Paid " + stamp(order.paid_at) : "Placed " + stamp(order.created_at)}
                    </p>
                  </div>
                  <div className="space-y-0.5 sm:text-right shrink-0">
                    <p className="font-display text-xl sm:text-2xl font-semibold tabular-nums text-foreground">
                      {formatINR(order.amount)}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Prepaid · INR
                    </p>
                  </div>
                </header>

                <div className="flex flex-col gap-5 p-5 sm:px-6">
                  <details className="order-last border-t border-border pt-4">
                    <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">Order reference &amp; timeline</summary>
                    <div className="my-4 flex flex-wrap items-center gap-2">
                      <code className="break-all text-xs text-muted-foreground">{item.order_id}</code>
                      <CopyTextButton value={item.order_id} label="Copy ref" copiedLabel="Copied" toastTitle="Order reference copied" />
                    </div>
                  <ol className="space-y-4 border-l border-border pl-4">
                    {[...item.manual_order_events]
                      .sort((a, b) => a.recorded_at.localeCompare(b.recorded_at))
                      .map((event) => (
                        <li key={event.recorded_at} className="relative space-y-0.5">
                          <span
                            aria-hidden="true"
                            className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-foreground"
                          />
                          <p className="text-xs font-medium text-foreground">
                            {orderStates[event.state]}
                          </p>
                          <time
                            className="block font-mono text-[11px] text-muted-foreground"
                            dateTime={event.recorded_at}
                          >
                            {stamp(event.recorded_at)}
                          </time>
                          {admin && (
                            <p className="break-all font-mono text-[10px] text-muted-foreground">
                              {event.actor === order.user_id
                                ? "Customer"
                                : "Admin " + event.actor}
                            </p>
                          )}
                        </li>
                      ))}
                  </ol>
                  </details>

                  <div className="min-w-0 space-y-4">
                    {admin ? (
                      <>
                        <p className="break-all font-mono text-[11px] text-muted-foreground rounded-[8px] border border-border/70 bg-background/60 px-3 py-2">
                          {[
                            role !== "viewer" && item.payer_upi && "Payer: " + item.payer_upi,
                            role !== "viewer" && item.bank_name && "Bank: " + item.bank_name,
                            item.late_review && "Late verification · lower priority",
                            item.priority_until && !item.late_review && item.state === "verification_pending" && "Priority review",
                            item.payment_url,
                            item.upi_id,
                            order.payment_id,
                            order.paid_at && stamp(order.paid_at),
                            item.refund_reference,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "No provider metadata yet"}
                        </p>
                        <Review item={item} actor={user.id} role={role} />
                      </>
                    ) : (
                      item.state === "awaiting_payment" ? (
                        <div className="flex flex-wrap items-start gap-3">
                        <Link href={base + "?q=" + item.order_id} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-foreground px-4 text-sm font-medium text-background hover:opacity-90">
                          Payment &amp; verification <ArrowUpRight className="size-4" />
                        </Link>
                        <CancelUnpaid item={item} actor={user.id} />
                        </div>
                      ) : <NextStep item={item} actor={user.id} now={now} />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <nav className="flex flex-wrap items-center gap-3 pt-2 text-xs">
        {page > 0 && (
          <Button
            asChild
            variant="outline"
            color="default"
            className="h-9 px-4 rounded-[8px] text-xs font-medium"
          >
            <Link href={href(page - 1)}>Previous</Link>
          </Button>
        )}
        {rows && rows.length > 20 && (
          <Button
            asChild
            variant="outline"
            color="default"
            className="h-9 px-4 rounded-[8px] text-xs font-medium"
          >
            <Link href={href(page + 1)}>Next</Link>
          </Button>
        )}
        <form action={base}>
          <input type="hidden" name="q" value={search} />
          <input type="hidden" name="state" value={state} />
          <input type="hidden" name="page" value={page} />
          <button type="submit" className={link + " font-medium cursor-pointer"}>
            Refresh status
          </button>
        </form>
      </nav>
    </WorkspaceShell>
  );
}
