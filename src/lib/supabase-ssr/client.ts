import { authConfig } from "./config";
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const { url, key } = authConfig();
  return createBrowserClient(url, key, {
    isSingleton: typeof window !== "undefined",
    auth: { persistSession: true, autoRefreshToken: typeof window !== "undefined" },
  });
}
