import { testAccess, type TestOrder } from "./test-orders";
import { premiumAdmin, library } from "./has-access";
import { paymentState } from "./verification";
import { ensureUserTokens, revokeOrderTokens } from "./tokens";
import { isPremiumSlug } from "@/lib/site-config";

import { checkoutEnabled, live, orderMode, sandbox } from "./mode";

export async function offers(userId: string, slug: string, existingAccess?: Awaited<ReturnType<typeof library>>) {
  if (!isPremiumSlug(slug)) throw Error("Unknown product");
  const access = existingAccess ?? await library(userId);
  const simulated = testAccess(sandbox(userId) ? await testHistory(userId) : [], slug);
  const owned = access.some(item => item.slug === slug);
  const admin = premiumAdmin();
  const [catalog, component, year] = await Promise.all([
    admin.from("premium_components").select("slug").eq("slug", slug).eq("active", true).maybeSingle(),
    admin.from("component_prices").select("currency,amount,premium_components!inner(active)")
      .eq("slug", slug).in("currency", ["INR", "USD"]).eq("premium_components.active", true),
    admin.from("plan_prices").select("currency,amount,plans!inner(active,kind)")
      .eq("plan_id", "yearly").in("currency", ["INR", "USD"]).eq("plans.active", true).eq("plans.kind", "yearly")
  ]);
  if (catalog.error || component.error || year.error) throw Error("Catalog unavailable");
  const minor = (amount: number) => Math.round(Number(amount) * 100);
  const compInr = component.data?.find(row => row.currency === "INR");
  const compUsd = component.data?.find(row => row.currency === "USD");
  const yearInr = year.data?.find(row => row.currency === "INR");
  const yearUsd = year.data?.find(row => row.currency === "USD");
  const canBuySingle = !simulated.single && !simulated.yearly && !owned && Boolean(compInr);
  const canBuyYearly = !simulated.yearly && Boolean(catalog.data) && !access.some(item => item.plan_kind) && Boolean(yearInr);
  return {
    owned,
    simulated: Boolean(catalog.data && (simulated.single || simulated.yearly)),
    single: canBuySingle ? minor(compInr!.amount) : 0,
    singleUsd: canBuySingle && compUsd ? minor(compUsd.amount) : 0,
    yearly: canBuyYearly ? minor(yearInr!.amount) : 0,
    yearlyUsd: canBuyYearly && yearUsd ? minor(yearUsd.amount) : 0,
  };
}

export async function razorpay(path: string, body?: object) {
  const key = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key?.startsWith(live() ? "rzp_live_" : "rzp_test_") || !secret) throw Error("Invalid gateway configuration");
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    method: body ? "POST" : "GET", cache: "no-store", signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Basic " + Buffer.from(key + ":" + secret).toString("base64"),
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!response.ok) throw Error("Gateway unavailable");
  return response.json();
}

export async function reconcile(paymentId: string, expectedOrder?: string, refundEvent = false) {
  if (!/^pay_[a-zA-Z0-9]+$/.test(paymentId)) throw Error("Invalid payment");
  const payment = await razorpay("payments/" + paymentId);
  if (expectedOrder && payment.order_id !== expectedOrder) throw Error("Order mismatch");
  const admin = premiumAdmin();
  const {data, error} = await admin.from("checkout_orders").select("*")
    .eq("mode",orderMode()).eq("provider_order", payment.order_id).maybeSingle();
  if (error) throw error;
  if (!data && !expectedOrder) return "unrelated";
  if (!data || !checkoutEnabled(data.user_id)) throw Error("Unknown order");
  const status = paymentState(payment, paymentId, data.provider_order, data.amount);
  if (refundEvent && !payment.amount_refunded) return "pending";
  if (status === "pending") return status;
  if (live()) {
    // Compare-and-set prevents duplicate delivery or a late capture reversing a refund.
    const update = admin.from("checkout_orders").update({
      payment_id: paymentId, status, paid_at: data.paid_at ?? new Date().toISOString()
    }).eq("mode","live").eq("id",data.id).eq("provider_order",payment.order_id)
      .eq("amount",payment.amount);
    const saved = await (status === "paid"
      ? update.eq("status","pending").is("payment_id",null)
      : update.in("status",["pending","paid"]).or("payment_id.is.null,payment_id.eq."+paymentId))
      .select("status").maybeSingle();
    if (saved.error) throw saved.error;
    if (saved.data) {
      if (saved.data.status === "paid") {
        await ensureUserTokens(data.user_id);
      } else if (saved.data.status === "refunded") {
        await revokeOrderTokens(data.id);
      }
      return saved.data.status;
    }
    const current = await admin.from("checkout_orders").select("status")
      .eq("id",data.id).eq("payment_id",paymentId).single();
    if (!["paid","refunded"].includes(current.data?.status)) throw Error("Payment conflict");
    if (current.data!.status === "paid") {
      await ensureUserTokens(data.user_id);
    } else if (current.data!.status === "refunded") {
      await revokeOrderTokens(data.id);
    }
    return current.data!.status;
  }
  const result = await admin.rpc("settle_test_checkout", {
    provider_id: data.provider_order, payment: paymentId, paise: data.amount, refunded: status === "refunded"
  });
  if (result.error) throw result.error;
  if (result.data === "paid") {
    await ensureUserTokens(data.user_id);
  } else if (result.data === "refunded") {
    await revokeOrderTokens(data.id);
  }
  return result.data as "paid" | "refunded";
}

export async function testHistory(userId: string): Promise<TestOrder[]> {
  if (!checkoutEnabled(userId)) return [];
  const {data,error} = await premiumAdmin().from("checkout_orders")
    .select("id,slug,plan_id,status,amount,created_at,paid_at")
    .eq("mode",orderMode()).eq("user_id",userId).order("created_at",{ascending:false});
  if (error) throw error;
  return data as TestOrder[];
}

// Recover a missed callback from Razorpay's authenticated order record.
export async function refreshOrder(order: string) {
  if (!/^order_[a-zA-Z0-9]+$/.test(order)) throw Error("Invalid order");
  const {items} = await razorpay("orders/" + order + "/payments");
  if (!Array.isArray(items)) throw Error("Payment lookup failed");
  const completed = items.find(p => p.status === "captured" || p.status === "refunded");
  if (completed) return reconcile(completed.id,order);
  return items.some(p => p.status === "authorized") ? "processing" : "pending";
}
