import { testAccess, type TestOrder } from "./test-orders";
import { premiumAdmin, library } from "./has-access";
import { paymentState } from "./verification";
import { isPremiumSlug } from "@/lib/site-config";

export function sandbox(userId: string) {
  return Boolean(userId && userId === process.env.CHECKOUT_TEST_USER_ID &&
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
    process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET);
}

export async function offers(userId: string | null, slug: string) {
  if (!isPremiumSlug(slug)) throw Error("Unknown product");
  const [access, history] = userId ? await Promise.all([library(userId), testHistory(userId)]) : [[], []];
  const simulated = testAccess(history, slug);
  const owned = access.some(item => item.slug === slug);
  const admin = premiumAdmin();
  const [catalog, component, year] = await Promise.all([
    admin.from("premium_components").select("slug").eq("slug", slug).eq("active", true).maybeSingle(),
    admin.from("component_prices").select("amount,premium_components!inner(active)")
      .eq("slug", slug).eq("currency", "INR").eq("premium_components.active", true).maybeSingle(),
    admin.from("plan_prices").select("amount,plans!inner(active,kind)")
      .eq("plan_id", "yearly").eq("currency", "INR").eq("plans.active", true).eq("plans.kind", "yearly").maybeSingle()
  ]);
  if (catalog.error || component.error || year.error) throw Error("Catalog unavailable");
  const paise = (amount: number) => Math.round(Number(amount) * 100);
  return {
    owned,
    simulated: Boolean(catalog.data && (simulated.single || simulated.yearly)),
    single: !simulated.single && !simulated.yearly && !owned && component.data ? paise(component.data.amount) : 0,
    yearly: !simulated.yearly && catalog.data && !access.some(item => item.plan_kind) && year.data ? paise(year.data.amount) : 0
  };
}

export async function razorpay(path: string, body?: object) {
  const key = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key?.startsWith("rzp_test_") || !secret) throw Error("Test keys required");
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
    .eq("mode","test").eq("provider_order", payment.order_id).maybeSingle();
  if (error) throw error;
  if (!data && !expectedOrder) return "unrelated";
  if (!data || !sandbox(data.user_id)) throw Error("Unknown order");
  const status = paymentState(payment, paymentId, data.provider_order, data.amount);
  if (refundEvent && !payment.amount_refunded) return "pending";
  if (status === "pending") return status;
  const result = await admin.rpc("settle_test_checkout", {
    provider_id: data.provider_order, payment: paymentId, paise: data.amount, refunded: status === "refunded"
  });
  if (result.error) throw result.error;
  return result.data as "paid" | "refunded";
}

export async function testHistory(userId: string): Promise<TestOrder[]> {
  if (!sandbox(userId)) return [];
  const {data,error} = await premiumAdmin().from("checkout_orders")
    .select("id,slug,plan_id,status,amount,created_at,paid_at")
    .eq("mode","test").eq("user_id",userId).order("created_at",{ascending:false});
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
