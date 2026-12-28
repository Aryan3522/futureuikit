// Use the same public key on the browser, server and refresh proxy.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function authConfig() {
  if (!supabaseUrl || !supabaseKey) throw new Error("Missing Supabase authentication settings");
  return { url: supabaseUrl, key: supabaseKey };
}

export function authUnavailable(error: {status?: number} | null) {
  return Boolean(error && (!error.status || error.status === 429 || error.status >= 500));
}
