"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { offers } from "@/lib/premium/checkout";
import { staffRole, canManage } from "@/lib/premium/staff";
import { manualEnabled } from "@/lib/premium/mode";
import { orderUser, paymentUrl, upiPattern, uuid } from "@/lib/premium/manual";
import { premiumAdmin } from "@/lib/premium/has-access";
import { generateRawToken } from "@/lib/premium/tokens";
import { isPremiumSlug } from "@/lib/site-config";
import { getPremiumSource } from "@/lib/premium/get-premium-source";
import { sendPaymentReceiptEmail } from "@/lib/email/receipt";
import { componentsList } from "@/data/component-library-data";

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const orders = "/dashboard/orders";
const queue = "/admin/orders";

export async function requestOrder(form: FormData) {
  const user = await orderUser();
  const slug = field(form, "slug");
  const kind = field(form, "kind");
  if (field(form, "currency") !== "INR" || !manualEnabled() || !user.email || user.id !== field(form, "account") ||
      !isPremiumSlug(slug) || (kind !== "single" && kind !== "yearly")) redirect("/checkout");
  const prices = await offers(user.id, slug).catch(() => null);
  const amount = prices?.[kind];
  if (!amount || amount !== Number(field(form, "amount"))) redirect(orders + "?error=price");
  const payer = field(form, "payer").toLowerCase();
  const bank = field(form, "bank");
  const recipient = process.env.MANUAL_UPI_ID?.trim() ?? "";
  if (!upiPattern.test(recipient)) redirect(orders + "?error=recipient");
  if (!upiPattern.test(payer) || payer === recipient.toLowerCase() ||
      bank.length < 2 || bank.length > 80 || !/^[\p{L}\p{M} .&'()-]+$/u.test(bank)) redirect(orders + "?error=payer");
  if (!(await deliveryReady(kind === "single" ? slug : null))) redirect(orders + "?error=delivery");
  const { data, error } = await premiumAdmin().rpc("request_upi_order", {
    p_payer: payer, p_bank: bank, p_recipient: recipient,
    p_user: user.id, p_email: user.email, p_slug: slug, p_kind: kind, p_amount: amount,
  });
  if (error || !data) redirect(orders + (error?.code === "23505" ? "?error=open" : "?error=request"));
  revalidatePath(orders);
  revalidatePath(queue);
  redirect(orders + "?q=" + data);
}

async function deliveryReady(slug: string | null) {
  const db = premiumAdmin();
  try {
    const catalog = slug ? [slug] : (await db.from("premium_components").select("slug").eq("active", true)).data?.map(row => row.slug);
    if (!catalog?.length || (await db.rpc("source_delivery_ready")).data !== true) return false;
    for (let i = 0; i < catalog.length; i += 5) {
      const ready = await Promise.all(catalog.slice(i,i+5).map(async key => isPremiumSlug(key) && Boolean(await getPremiumSource(key))));
      if (!ready.every(Boolean)) return false;
    }
    return true;
  } catch { return false; }
}

export async function updateOrder(form: FormData) {
  const action = field(form, "action");
  const admin = action !== "review";
  const user = await orderUser(admin);
  const id = field(form, "id");
  const page = admin ? queue : orders;
  if (!uuid.test(id)) redirect(page);
  const destination = page + "?q=" + id;
  const fail = (code: string): never => redirect(destination + "&error=" + code);
  if (admin && !canManage(await staffRole(user.id), action)) return fail("access");
  const db = premiumAdmin();
  const { data: order } = await db.from("checkout_orders").select("user_id,slug,amount")
    .eq("id", id).eq("mode","manual").maybeSingle();
  if (!order || user.id !== field(form, "actor") ||
    (admin ? order.user_id === user.id : order.user_id !== user.id)) return fail("access");

  let approvalHash: string | undefined;
  const input: Record<string, unknown> = { expected: field(form, "expected") };
  if (admin && field(form, "confirmed") !== "yes") return fail("confirm");
  if (action === "awaiting_payment") {
    if (field(form,"method") === "upi") {
      const upi = process.env.MANUAL_UPI_ID?.trim() ?? "";
      if (!upiPattern.test(upi)) return fail("method");
      input.upi = upi;
    } else {
      const url = field(form,"url");
      if (!paymentUrl.test(url)) return fail("method");
      input.url = url;
    }
    if (!(await deliveryReady(order.slug))) return fail("delivery");
  } else if (action === "approved") {
    const price = field(form,"amount");
    const paid = field(form,"paidAt");
    const amount = Math.round(Number(price) * 100);
    if (!/^\d+(\.\d{1,2})?$/.test(price) || amount !== order.amount ||
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(paid)) return fail("payment");
    const date = new Date(paid + "+05:30");
    if (!Number.isFinite(date.getTime()) || date.getTime() > Date.now()) return fail("payment");
    const { hash, prefix, last4, ciphertext } = generateRawToken(order.slug ? "single" : "yearly");
    approvalHash = hash;
    Object.assign(input, { reference: field(form,"reference"), amount,
      paidAt: date.toISOString(), token: { hash, prefix, last4, ciphertext } });
  } else if (action === "refunded") {
    const reference = field(form, "reference");
    if (!/^[a-zA-Z0-9_-]{6,100}$/.test(reference)) return fail("payment");
    input.reference = reference;
  } else if (!["review","cancelled","expired","rejected"].includes(action)) return fail("access");

  const { error } = await db.rpc("transition_manual_order", {
    p_id: id, p_actor: user.id, p_action: action, p_input: input,
  });
  if (error) return fail(error.code === "23505" ? "duplicate" : "transition");

  // Send branded email receipt strictly after verified approval succeeds.
  // Fail-safe: email failure must never roll back or break a confirmed payment.
  let receiptStatus = "";
  if (action === "approved" && approvalHash) {
    receiptStatus = "unconfirmed";
    try {
      // The approval RPC is idempotent. Only the request whose token was
      // committed should send a receipt, even if two reviewers clicked together.
      const [meta, payment, grant] = await Promise.all([
        db.from("manual_orders").select("email,upi_id").eq("order_id", id).eq("state","approved").single(),
        db.from("checkout_orders").select("payment_id,paid_at,amount").eq("id",id)
          .eq("user_id",order.user_id).eq("mode","manual").eq("status","paid").single(),
        db.from("access_tokens").select("token_hash").eq("order_id",id)
          .eq("user_id",order.user_id).is("revoked_at",null).single(),
      ]);
      if (grant.data && grant.data.token_hash !== approvalHash) {
        receiptStatus = "already_approved";
      } else if (grant.data && meta.data?.email && payment.data?.payment_id && payment.data.paid_at) {
        const productTitle = order.slug
          ? componentsList.find((c) => c.slug === order.slug)?.title ?? order.slug
          : "Yearly All-Access Pass";
        const result = await sendPaymentReceiptEmail({
          orderId: id,
          recipientEmail: meta.data.email,
          productTitle,
          isYearly: !order.slug,
          amountPaise: payment.data.amount,
          paymentReference: payment.data.payment_id,
          paymentMethod: meta.data.upi_id ? "UPI" : "Razorpay Link",
          paidAtIso: payment.data.paid_at,
        });
        receiptStatus = result.sent ? "sent" : result.reason;
      }
    } catch {
      receiptStatus = "network_error";
    }
  }

  revalidatePath("/dashboard");
  revalidatePath(orders);
  revalidatePath(queue);
  redirect(receiptStatus ? `${destination}&receipt=${receiptStatus}` : destination);
}

/**
 * Allows a customer to cancel their own unpaid request (requested or awaiting_payment only).
 * Never allowed once verification_pending, approved, or refunded.
 */
export async function cancelOwnOrder(form: FormData) {
  const user = await orderUser(false);
  const id = field(form, "id");
  const expected = field(form, "expected");
  if (!uuid.test(id)) redirect(orders);
  const destination = orders + "?q=" + id;
  const fail = (code: string): never => redirect(destination + "&error=" + code);

  if (
    user.id !== field(form, "actor") ||
    field(form, "confirmed") !== "yes" ||
    !["requested", "awaiting_payment"].includes(expected)
  ) {
    return fail("cancel");
  }

  const db = premiumAdmin();
  const { error } = await db.rpc("cancel_own_manual_order", {
    p_id: id,
    p_actor: user.id,
    p_expected: expected,
  });
  if (error) return fail("transition");

  revalidatePath("/dashboard");
  revalidatePath(orders);
  revalidatePath(queue);
  redirect(destination);
}
