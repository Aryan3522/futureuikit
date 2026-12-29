import { notFound } from "next/navigation";
import { checkoutUser } from "@/lib/premium/checkout-user";
import { premiumAdmin } from "@/lib/premium/has-access";
import { live, orderMode } from "@/lib/premium/mode";
import { getOrderToken } from "@/lib/premium/tokens";
import { componentsList } from "@/data/component-library-data";
import { getRegistryStats } from "@/lib/registry-stats";
import { SessionSync } from "../../session-sync";
import { ConfirmationView } from "@/components/checkout/confirmation-view";
import { OrderStatusPageClient } from "@/components/checkout/order-status-page-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payment Confirmation", robots: { index: false } };

const UUID_PATTERN = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export default async function PaymentConfirmationPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  if (!UUID_PATTERN.test(orderId)) notFound();

  const user = await checkoutUser();
  if (!user) {
    return (
      <main
        className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16"
        role="alert"
      >
        <div className="max-w-md text-center space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Verification unavailable
          </h1>
          <p className="text-sm text-muted-foreground">
            We couldn’t verify your sign-in right now. Please refresh shortly.
          </p>
        </div>
      </main>
    );
  }

  // Strictly scoped to the authenticated user and active order mode.
  // Users can never view another customer's order via URL manipulation.
  const { data: order, error } = await premiumAdmin()
    .from("checkout_orders")
    .select("id,slug,plan_id,status,amount,created_at,paid_at,payment_id,provider_order")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .eq("mode", orderMode())
    .maybeSingle();

  if (error || !order) notFound();

  const componentMeta = order.slug
    ? componentsList.find((item) => item.slug === order.slug)
    : null;
  const isYearly = order.plan_id === "yearly";
  const productTitle = isYearly
    ? "Yearly Premium Access"
    : componentMeta?.title ?? order.slug ?? "Premium Component";
  const { premiumCount } = getRegistryStats();

  const customerName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    (user.user_metadata?.nickname as string | undefined);

  const isVerifiedPaid =
    order.status === "paid" &&
    Boolean(order.payment_id) &&
    Boolean(order.provider_order) &&
    Boolean(order.paid_at);

  const accessToken = isVerifiedPaid
    ? await getOrderToken(user.id, order.id).catch(() => null)
    : null;

  return (
    <main className="relative flex min-h-[calc(100dvh-var(--chrome-height))] w-full flex-col justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SessionSync account={user.id} />

      {/* Subtle architectural background wash (zero clutter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/[0.03] to-transparent"
      />

      <div className="relative z-10 w-full">
        {isVerifiedPaid ? (
          <ConfirmationView
            order={{
              id: order.id,
              slug: order.slug,
              productTitle,
              productCategory: componentMeta?.type,
              planId: order.plan_id,
              amount: order.amount,
              paidAt: order.paid_at!,
              createdAt: order.created_at,
              paymentId: order.payment_id!,
              providerOrder: order.provider_order!,
              customerEmail: user.email ?? "",
              customerName,
              premiumCount,
              isTest: !live(),
              accessToken,
            }}
          />
        ) : (
          <OrderStatusPageClient
            orderId={order.id}
            status={order.status === "paid" ? "pending" : order.status}
            productTitle={productTitle}
            slug={order.slug}
            isYearly={isYearly}
            amount={order.amount}
          />
        )}
      </div>
    </main>
  );
}
