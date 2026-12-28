import { createClient } from "./supabase-ssr/client";
import { supabaseUrl, supabaseKey } from "./supabase-ssr/config";

// Testimonials share the header's cookie-backed client and refresh lock.
export const supabase = typeof window !== "undefined" && supabaseUrl && supabaseKey
  ? createClient()
  : null;
