import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-ssr/server";
import { premiumAdmin } from "./has-access";
import { preview } from "./mode";

export const permissions = {
  admin: "Manage orders, publish links, approve payments and record refunds",
  reviewer: "Read orders, publish payment instructions and approve payments",
  viewer: "Read customer orders and payment history only",
};
export type StaffRole = keyof typeof permissions | "owner";

const lookupRole = cache(async (id: string): Promise<StaffRole | null | "unavailable"> => {
  if (!id || preview) return null;
  const { data, error } = await premiumAdmin().from("site_roles").select("role").eq("user_id",id).maybeSingle();
  if (error) return "unavailable";
  if (!data) return null;
  return data.role === "owner" || Object.hasOwn(permissions,data.role) ? data.role : null;
});

export async function staffRole(id: string, required = false): Promise<StaffRole | null> {
  const role = await lookupRole(id);
  if (role !== "unavailable") return role;
  if (required) redirect("/admin/unavailable");
  return null;
}

export async function requireOwner() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user?.email_confirmed_at || await staffRole(user.id, true) !== "owner") notFound();
  return user;
}

export function canManage(role: StaffRole | null, action: string) {
  return role === "owner" || role === "admin" ||
    (role === "reviewer" && ["awaiting_payment","approved"].includes(action));
}
