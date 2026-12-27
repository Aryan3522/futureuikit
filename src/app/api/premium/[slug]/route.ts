import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-ssr/server";
import { hasPremiumAccess } from "@/lib/premium/has-access";
import { getPremiumSource } from "@/lib/premium/get-premium-source";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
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
    const headers = new Headers(noStore);
    if (new URL(req.url).searchParams.has("download")) {
      headers.set("Content-Disposition", 'attachment; filename="' + slug + '.json"');
    }
    return NextResponse.json(source, { headers });
  } catch(err) {
    console.error("premium route error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500, headers: noStore });
  }
}