import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-ssr/server";
import { sandbox } from "@/lib/premium/mode";
import release from "@/lib/premium/release.json";
import { hasPremiumAccess, premiumAdmin } from "@/lib/premium/has-access";
import { getPremiumSource } from "@/lib/premium/get-premium-source";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

// Next would otherwise synthesize HEAD by calling GET.
export function HEAD() {
  return new Response(null, { status: 405, headers: { ...noStore, Allow: "GET, PATCH" } });
}

function automated(req: Request) {
  return req.headers.has("next-router-prefetch") ||
    /prefetch|prerender/i.test([req.headers.get("purpose"), req.headers.get("sec-purpose")].join(" ")) ||
    ["cross-site", "same-site"].includes(req.headers.get("sec-fetch-site") ?? "");
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    if (automated(req)) return new Response(null, { status: 403, headers: noStore });
    const { slug } = await params;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401, headers: noStore });
    }

    if (!(await hasPremiumAccess(user.id, slug))) {
      return NextResponse.json({ error: "No access to this component" }, { status: 403, headers: noStore });
    }

    const source = await getPremiumSource(slug);
    if (!source) {
      return NextResponse.json({ error: "Component not found" }, { status: 404, headers: noStore });
    }
    const download = new URL(req.url).searchParams.has("download");
    const response = NextResponse.json(source, { headers: noStore });
    if (download) response.headers.set("Content-Disposition", 'attachment; filename="' + slug + '.json"');
    if (req.signal.aborted) return new Response(null, { status: 499, headers: noStore });

    const { data: eventId, error } = await premiumAdmin().rpc("record_source_access", {
      p_user: user.id, p_slug: slug, p_release: release.commit,
      p_action: download ? "download" : "view", p_allow_test: Boolean(sandbox(user.id))
    });
    if (error) {
      console.error("Unable to record source delivery", error.code);
      return NextResponse.json({ error: "Source temporarily unavailable. Please retry." }, { status: 503, headers: noStore });
    }
    if (!eventId) return NextResponse.json({ error: "Access expired" }, { status: 403, headers: noStore });
    response.headers.set("X-Source-Event", eventId);
    return response;
  } catch(err) {
    console.error("premium route error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500, headers: noStore });
  }
}
// Confirm a browser display or download handoff. Direct API clients may never send this.
export async function PATCH(req: Request, { params }: { params: Promise<{slug:string}> }) {
  const id = req.headers.get("X-Source-Event");
  if (automated(req) || !id || !/^[a-f0-9-]{36}$/i.test(id)) {
    return new Response(null, { status: 400, headers: noStore });
  }
  const { slug } = await params;
  const supabase = await createClient();
  const { data: {user} } = await supabase.auth.getUser();
  if (!user) return new Response(null, { status: 401, headers: noStore });
  const { error } = await premiumAdmin().from("premium_source_events")
    .update({ browser_confirmed_at: new Date().toISOString() })
    .eq("id", id).eq("user_id", user.id).eq("component", slug).is("browser_confirmed_at", null);
  return new Response(null, { status: error ? 503 : 204, headers: noStore });
}
