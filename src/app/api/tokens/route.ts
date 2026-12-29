import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-ssr/server";
import { isAccessTokensSchemaMissing, listUserTokens } from "@/lib/premium/tokens";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

/**
 * Returns the signed-in user's unique Future UI access tokens.
 * Automatically mints missing tokens for earlier buyers (legacy purchases,
 * active subscriptions, and paid orders) before responding.
 */
export async function GET(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401, headers: noStore });
    }

    const reveal = req.headers.get("X-Future-UI-Reveal") === "token";
    const tokens = await listUserTokens(user.id, reveal);
    const id = new URL(req.url).searchParams.get("id");
    if (id) {
      const token = tokens.find(item => item.id === id);
      return NextResponse.json({token: token ?? null}, {headers:noStore});
    }
    const slug = new URL(req.url).searchParams.get("slug")?.trim();

    if (slug) {
      // Active yearly token grants access to all active premium components.
      const activeYearly = tokens.find((t) => t.scope === "yearly" && t.status === "active") ?? null;
      const singleMatches = tokens.filter((t) => t.scope === "single" && t.slug === slug);
      const activeSingle = singleMatches.find((t) => t.status === "active") ?? null;
      const latestSingle = singleMatches[0] ?? null;
      return NextResponse.json(
        {
          slug,
          token: activeYearly ?? activeSingle ?? latestSingle,
        },
        { headers: noStore }
      );
    }

    return NextResponse.json({ tokens: tokens.map(item => ({...item,token:""})) }, { headers: noStore });
  } catch (err) {
    if (isAccessTokensSchemaMissing(err as { code?: string; message?: string })) {
      return NextResponse.json({ code:"SCHEMA_MISSING", error:"Token setup is incomplete. Please contact support." }, {status:503,headers:noStore});
    }
    return NextResponse.json(
      { error: "Unable to load access tokens" },
      { status: 500, headers: noStore }
    );
  }
}
