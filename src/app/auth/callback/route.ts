import { checkoutReturn } from "@/lib/premium/return-path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-ssr/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const jar = await cookies();
  const [checkout,plan] = (jar.get("checkout_intent")?.value ?? "").split(":");
  jar.set("checkout_intent", "", { path: "/auth/callback", maxAge: 0 });
  const nextParam = searchParams.get("next");
  const isRecovery = nextParam === "/reset-password";
  const safeNext = isRecovery
    ? "/reset-password"
    : searchParams.has("next")
      ? "/dashboard"
      : checkoutReturn(new URLSearchParams({checkout,plan}));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
  }
  return NextResponse.redirect(
    `${origin}${isRecovery ? "/reset-password?error=expired" : "/login"}`
  );
}