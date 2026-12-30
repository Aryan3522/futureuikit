import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-ssr/server";
import { premiumAdmin } from "./has-access";
import { staffRole } from "./staff";

export const orderStates = {
  requested: "Request received",
  awaiting_payment: "Ready for payment",
  verification_pending: "Awaiting verification",
  approved: "Access granted",
  rejected: "Rejected",
  cancelled: "Cancelled",
  expired: "Expired",
  refunded: "Refunded",
};
export type OrderState = keyof typeof orderStates;
export type ManualOrder = {
  order_id: string; product: string; email: string; state: OrderState;
  payer_upi: string | null; bank_name: string | null; priority_until: string | null; late_review: boolean;
  payment_url: string | null; upi_id: string | null; refund_reference: string | null;
  checkout_orders: { user_id: string; amount: number; slug: string | null; created_at: string;
    paid_at: string | null; payment_id: string | null };
  manual_order_events: { actor: string; state: OrderState; recorded_at: string }[];
};
export const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const paymentUrl = /^https:\/\/rzp\.io\/(?:rzp|i|l)\/[a-zA-Z0-9_-]{3,100}$/;
export const upiPattern = /^[a-zA-Z0-9._-]{2,100}@[a-zA-Z0-9.-]{2,64}$/;

export const orderUser = cache(async (admin = false) => {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) redirect("/login");
  if (admin && (!user.email_confirmed_at || !await staffRole(user.id, true))) notFound();
  return user;
});

export async function manualOrders(admin: boolean, search = "", page = 0, state = "") {
  const user = await orderUser(admin);
  let query = premiumAdmin().from("manual_orders").select(
    "order_id,product,email,state,payer_upi,bank_name,priority_until,late_review,payment_url,upi_id,refund_reference,checkout_orders!inner(user_id,mode,slug,amount,created_at,paid_at,payment_id),manual_order_events(actor,state,recorded_at)"
  ).eq("checkout_orders.mode", "manual");
  if (admin) query = query.order("late_review");
  query = query.order("updated_at", { ascending: false }).order("order_id");
  if (!admin) query = query.eq("checkout_orders.user_id", user.id);
  if (uuid.test(search)) query = query.eq("order_id", search);
  else if (search && admin) query = query.ilike("email", "%" + search.replace(/[\\%_]/g, "") + "%");
  else if (search) notFound();
  if (Object.hasOwn(orderStates, state)) query = query.eq("state", state);
  const { data, error } = await query.range(page * 20, page * 20 + 20);
  if (error) return null;
  return data as unknown as ManualOrder[];
}
