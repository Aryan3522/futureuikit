import { sandbox } from "./mode";
import { testAccess, type TestOrder } from "./test-orders";
import { createClient } from "@supabase/supabase-js";

export function premiumAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY; // server-only
  if (!url || !key) throw new Error("Supabase server env vars are missing");

  return createClient(url, key, { auth: { persistSession: false } });
}

export async function library(userId: string) {
  const { data, error } = await premiumAdmin().rpc("premium_library", { p_user: userId });
  if (error) throw error;
  const rows = data as {slug: string; plan_kind: string | null}[];
  // The verified order is the entitlement. No second grant can survive a refund.
  const admin = premiumAdmin();
  const paid = await admin.from("checkout_orders")
    .select("slug,plan_id,status,paid_at").eq("user_id", userId)
    .in("mode", sandbox(userId) ? ["test", "live", "manual"] : ["live", "manual"])
    .eq("status","paid").not("payment_id","is",null).or("mode.eq.manual,provider_order.not.is.null");
  if (paid.error) throw paid.error;
  if (!paid.data.length) return rows;
  const catalog = await admin.from("premium_components").select("slug").eq("active",true);
  if (catalog.error) throw catalog.error;
  const result = new Map(rows.map(row => [row.slug,row]));
  for (const {slug} of catalog.data) {
    const {single, yearly} = testAccess(paid.data as TestOrder[], slug);
    if (yearly || (single && !result.has(slug))) {
      result.set(slug,{slug,plan_kind:yearly ? "yearly" : null});
    }
  }
  return [...result.values()];
}

export async function hasPremiumAccess(userId: string, slug: string) {
  return (await library(userId)).some(row => row.slug === slug);
}
