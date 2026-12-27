import { authUnavailable } from "@/lib/supabase-ssr/config";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-ssr/server";
import { checkoutLogin } from "./return-path";

// Never render account data or prices until the server verifies the session.
export async function checkoutUser(slug?: string, yearly = false) {
  const result = await createClient().then(client => client.auth.getUser()).catch(() => null);
  if (!result) return null;
  const { data: { user }, error } = result;
  if (user) return user;
  if (authUnavailable(error)) return null;
  redirect(checkoutLogin(slug, yearly));
}
