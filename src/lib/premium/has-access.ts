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
  return data as {slug: string; plan_kind: string | null}[];
}

export async function hasPremiumAccess(userId: string, slug: string) {
  const { data, error } = await premiumAdmin().rpc("has_premium_access", {
    p_user: userId,
    p_slug: slug,
  });
  if (error) throw error;
  return data === true;
}