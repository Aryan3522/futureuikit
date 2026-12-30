import { checkoutEnabled, orderMode, paymentMode } from "@/lib/premium/mode";
import { authUnavailable } from "@/lib/supabase-ssr/config";
import { createClient } from "@/lib/supabase-ssr/server";
import { premiumAdmin } from "@/lib/premium/has-access";
import { offers, refreshOrder, razorpay, reconcile } from "@/lib/premium/checkout";
import { signed } from "@/lib/premium/verification";
import { getPremiumSource } from "@/lib/premium/get-premium-source";
import { isPremiumSlug } from "@/lib/site-config";

export async function POST(req: Request) {
  const fail = (status: number) => Response.json({ error: "Checkout unavailable" }, { status });
  // Next.js may normalize the internal URL to localhost in a production build.
  // Compare against the actual HTTP Host including its port, never a client-supplied return URL.
  const host = req.headers.get("host");
  const protocol = new URL(req.url).protocol;
  if (!host || req.headers.get("origin") !== protocol + "//" + host ||
      req.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return fail(403);
  try {
    const { data: { user }, error } = await (await createClient()).auth.getUser();
    if (!user) return fail(authUnavailable(error) ? 503 : 401);
    if (!checkoutEnabled(user.id)) return fail(403);
    const admin = premiumAdmin();
    const body = await req.json();
    if (body.action === "verify" || body.action === "refresh") {
      const {data} = await admin.from("checkout_orders").select("provider_order")
        .eq("mode",orderMode()).eq("id", body.id).eq("user_id", user.id).single();
      if (!data?.provider_order) return fail(404);
      if (body.action === "refresh") return Response.json({status:await refreshOrder(data.provider_order)});
      if (!signed(data.provider_order + "|" + body.razorpay_payment_id,
        body.razorpay_signature, process.env.RAZORPAY_KEY_SECRET!)) return fail(400);
      return Response.json({ status: await reconcile(body.razorpay_payment_id, data.provider_order) });
    }
    if (paymentMode() !== "razorpay") return fail(403);
    // The submitted account only detects stale tabs. Ownership always comes from getUser().
    if (body.currency !== "INR") return fail(409);
    if (body.account !== user.id) return fail(409);
    const { slug, kind } = body;
    if (kind !== "single" && kind !== "yearly") return fail(400);
    if (typeof slug !== "string" || !isPremiumSlug(slug)) return fail(400);
    const prices = await offers(user.id, slug);
    const amount = kind === "single" ? prices.single : prices.yearly;
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount !== body.amount) return fail(409);
    const single = kind === "single";
    const delivery = await admin.rpc("source_delivery_ready");
    if (delivery.error || delivery.data !== true) return fail(503);
    // Avoid collecting payment for a package we cannot currently deliver.
    let products: string[] = [slug];
    if (!single) {
      const catalog = await admin.from("premium_components").select("slug").eq("active", true);
      if (catalog.error || !catalog.data.length) return fail(503);
      products = catalog.data.map(row => row.slug);
      if (!products.includes(slug)) return fail(409);
    }
    const available = await Promise.all(products.map(async product =>
      isPremiumSlug(product) && Boolean(await getPremiumSource(product))
    ));
    if (!available.every(Boolean)) return fail(503);
    // An interrupted request can leave a reservation without a provider order.
    // Only expire unattached rows. A returned Razorpay order must be reconciled.
    const stale = await admin.from("checkout_orders").update({status:"failed"})
      .eq("mode", orderMode()).eq("user_id", user.id).eq("status","pending")
      .eq(single ? "slug" : "plan_id", single ? slug : "yearly")
      .is("provider_order",null).is("payment_id",null)
      .lt("created_at",new Date(Date.now() - 15 * 60_000).toISOString());
    if (stale.error) return fail(503);
    const inserted = await admin.from("checkout_orders").insert({
      mode: orderMode(), user_id: user.id, slug: single ? slug : null, plan_id: single ? null : "yearly", amount
    }).select().single();
    let order = inserted.data;
    if (inserted.error?.code === "23505") {
      const pending = await admin.from("checkout_orders").select("*").eq("mode",orderMode()).eq("user_id", user.id)
        .eq(single ? "slug" : "plan_id", single ? slug : "yearly").eq("status","pending").single();
      order = pending.data;
      if (!order?.provider_order || order.amount !== amount) return fail(409);
      const status = await refreshOrder(order.provider_order);
      if (status !== "pending") return Response.json({status});
    } else {
      if (!order) throw inserted.error;
      try {
        const remote = await razorpay("orders", { amount, currency: "INR", receipt: order.id });
        if (!/^order_[a-zA-Z0-9]+$/.test(remote.id) || remote.amount !== amount ||
            remote.currency !== "INR" || remote.receipt !== order.id) throw Error("Invalid order");
        const saved = await admin.from("checkout_orders").update({provider_order: remote.id})
          .eq("id",order.id).eq("status","pending").select().single();
        if (!saved.data) throw saved.error;
        order = saved.data;
      } catch (error) {
        await admin.from("checkout_orders").update({status:"failed"}).eq("id",order.id).is("provider_order", null);
        throw error;
      }
    }
    return Response.json({ key: process.env.RAZORPAY_KEY_ID, id: order.id, order_id: order.provider_order,
      currency: "INR", amount });
  } catch {
    return fail(503);
  }
}
