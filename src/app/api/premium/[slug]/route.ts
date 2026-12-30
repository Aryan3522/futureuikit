import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-ssr/server";
import { sandbox } from "@/lib/premium/mode";
import release from "@/lib/premium/release.json";
import { hasPremiumAccess, premiumAdmin } from "@/lib/premium/has-access";
import { getPremiumSource } from "@/lib/premium/get-premium-source";
import {
  ensureUserTokens,
  getTokenErrorResponse,
  hashAccessToken,
  isAccessTokensSchemaMissing,
  isFutureUiToken,
} from "@/lib/premium/tokens";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

function missingSchemaMessage(migration: string) {
  return process.env.NODE_ENV === "development"
    ? `Database migration missing: run ${migration} in your Supabase SQL Editor.`
    : "Source delivery is temporarily unavailable while access tables are updated. Please retry shortly.";
}

// Next would otherwise synthesize HEAD by calling GET.
export function HEAD() {
  return new Response(null, { status: 405, headers: { ...noStore, Allow: "GET, PATCH" } });
}

function automated(req: Request) {
  return req.headers.has("next-router-prefetch") ||
    /prefetch|prerender/i.test([req.headers.get("purpose"), req.headers.get("sec-purpose")].join(" ")) ||
    ["cross-site", "same-site"].includes(req.headers.get("sec-fetch-site") ?? "");
}

interface AuthResult {
  kind: "fui_token" | "user";
  userId: string;
  tokenHash?: string;
}

async function precheckFutureUiToken(tokenHash: string, slug: string) {
  const admin = premiumAdmin();
  const { data: tok, error } = await admin
    .from("access_tokens")
    .select("user_id,scope,slug,max_downloads,downloads_used,paused_at,revoked_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error) return { error };
  if (!tok) return { fail: getTokenErrorResponse("INVALID_TOKEN") };
  if (tok.revoked_at || tok.paused_at) return { fail: getTokenErrorResponse("TOKEN_REVOKED") };
  if (tok.scope === "single") {
    if (tok.slug !== slug) return { fail: getTokenErrorResponse("WRONG_COMPONENT", tok.slug) };
    if (tok.max_downloads !== null && tok.downloads_used >= tok.max_downloads) {
      return { fail: getTokenErrorResponse("TOKEN_EXHAUSTED", tok.slug) };
    }
  }
  return { userId: tok.user_id as string };
}

async function resolveAuth(req: Request, slug: string): Promise<{ auth?: AuthResult; response?: Response }> {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== null) {
    const match = authHeader.match(/^Bearer\s+(\S+)$/i);
    if (!match) {
      return { response: NextResponse.json({ error: "Invalid Authorization header" }, { status: 401, headers: noStore }) };
    }
    const presented = match[1];
    if (isFutureUiToken(presented)) {
      const tokenHash = hashAccessToken(presented);
      const check = await precheckFutureUiToken(tokenHash, slug);
      if (check.error) {
        if (isAccessTokensSchemaMissing(check.error)) {
          return {
            response: NextResponse.json(
              { code:"SCHEMA_MISSING", error: missingSchemaMessage("supabase/source-access.sql and supabase/access-tokens.sql") },
              { status: 503, headers: noStore }
            ),
          };
        }
        throw check.error;
      }
      if (check.fail) {
        return {
          response: NextResponse.json(
            { error: check.fail.message, code: check.fail.code },
            { status: check.fail.status, headers: noStore }
          ),
        };
      }
      return { auth: { kind: "fui_token", userId: check.userId!, tokenHash } };
    }

    return { response: NextResponse.json({ code: "INVALID_TOKEN", error: "Use a Future UI token from Dashboard → Tokens." }, {status: 401, headers: noStore}) };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { response: NextResponse.json({ error: "Sign in required" }, { status: 401, headers: noStore }) };
  }
  return { auth: { kind: "user", userId: user.id } };
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    if (automated(req)) return new Response(null, { status: 403, headers: noStore });
    const { slug } = await params;

    const { auth, response: authError } = await resolveAuth(req, slug);
    if (authError || !auth) return authError!;

    const allowTest = Boolean(sandbox(auth.userId));

    if (auth.kind === "user") {
      if (!(await hasPremiumAccess(auth.userId, slug))) {
        return NextResponse.json({ error: "No access to this component" }, { status: 403, headers: noStore });
      }
      if (req.headers.get("X-Future-UI-Claim") !== "source") {
        return NextResponse.json({error:"Open the Code tab to confirm source delivery."}, {status:403,headers:noStore});
      }
      await ensureUserTokens(auth.userId);
    }

    const source = await getPremiumSource(slug);
    if (!source) {
      return NextResponse.json({ error: "Component not found" }, { status: 404, headers: noStore });
    }
    const download = new URL(req.url).searchParams.has("download");
    const response = NextResponse.json(source, { headers: noStore });
    if (download) response.headers.set("Content-Disposition", 'attachment; filename="' + slug + '.json"');
    if (req.signal.aborted) return new Response(null, { status: 499, headers: noStore });

    const admin = premiumAdmin();
    const action = download ? "download" : "view";

    const claimParams = { p_slug: slug, p_release: release.commit, p_action: action, p_allow_test: allowTest };
    const { data: claimed, error } = auth.kind === "fui_token"
      ? await admin.rpc("claim_access_token", { ...claimParams, p_token_hash: auth.tokenHash })
      : await admin.rpc("consume_entitlement_token", { ...claimParams, p_user: auth.userId });
    if (error) throw error;
    if (!claimed?.ok || !claimed.event_id) {
      const fail = getTokenErrorResponse(claimed?.code ?? "NO_ACCESS", claimed?.slug);
      return NextResponse.json({ error: fail.message, code: fail.code }, { status: fail.status, headers: noStore });
    }
    response.headers.set("X-Source-Event", String(claimed.event_id));
    response.headers.set("X-Token-Scope", claimed.scope);
    if (claimed.scope === "single") response.headers.set("X-Token-Remaining", "0");
    return response;
  } catch (err) {
    if (isAccessTokensSchemaMissing(err as {code?:string;message?:string})) {
      return NextResponse.json({code:"SCHEMA_MISSING",error:missingSchemaMessage("supabase/source-access.sql and supabase/access-tokens.sql")}, {status:503,headers:noStore});
    }
    console.error("Premium delivery failed", (err as {code?:string})?.code);
    return NextResponse.json({ error: "Source temporarily unavailable. Please retry." }, { status: 503, headers: noStore });
  }
}

// Confirm a browser display or download handoff. Direct API clients may never send this.
export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const id = req.headers.get("X-Source-Event");
  if (automated(req) || !id || !/^[a-f0-9-]{36}$/i.test(id)) {
    return new Response(null, { status: 400, headers: noStore });
  }
  const { slug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response(null, { status: 401, headers: noStore });
  const { error } = await premiumAdmin().from("premium_source_events")
    .update({ browser_confirmed_at: new Date().toISOString() })
    .eq("id", id).eq("user_id", user.id).eq("component", slug).is("browser_confirmed_at", null);
  return new Response(null, { status: error ? 503 : 204, headers: noStore });
}
