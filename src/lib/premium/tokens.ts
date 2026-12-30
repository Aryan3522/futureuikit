import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { premiumAdmin } from "./has-access";
import { sandbox } from "./mode";
import { computeYearlyExpiry } from "@/components/checkout/format";

export type AccessTokenScope = "single" | "yearly";
export type AccessTokenSourceType =
  | "single_order"
  | "yearly_order"
  | "legacy_purchase"
  | "legacy_subscription";

export type AccessTokenStatus = "active" | "used" | "expired" | "revoked";

export interface AccessTokenSummary {
  id: string;
  scope: AccessTokenScope;
  sourceType: AccessTokenSourceType;
  slug: string | null;
  orderId: string | null;
  token: string;
  tokenPreview: string;
  maxDownloads: number | null;
  downloadsUsed: number;
  remainingDownloads: number | null;
  status: AccessTokenStatus;
  createdAt: string;
  consumedAt: string | null;
  lastUsedAt: string | null;
  expiresAt: string | null;
}

interface RawTokenRow {
  id: string;
  user_id: string;
  scope: AccessTokenScope;
  source_type: AccessTokenSourceType;
  slug: string | null;
  order_id: string | null;
  subscription_id: string | null;
  token_prefix: string;
  token_last4: string;
  token_ciphertext: string;
  max_downloads: number | null;
  downloads_used: number;
  created_at: string;
  consumed_at: string | null;
  last_used_at: string | null;
  paused_at: string | null;
  revoked_at: string | null;
}

const TOKEN_PATTERN = /^fui_[sy]_[A-Za-z0-9_-]{32,}$/;

export function isFutureUiToken(value: string): boolean {
  return TOKEN_PATTERN.test(value.trim());
}

export function hashAccessToken(rawToken: string): string {
  return createHash("sha256").update(rawToken.trim()).digest("hex");
}

function getEncryptionKey(): Buffer {
  const dedicated = process.env.ACCESS_TOKEN_ENCRYPTION_KEY?.trim();
  const baseSecret = dedicated || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!baseSecret) {
    throw new Error("Missing ACCESS_TOKEN_ENCRYPTION_KEY or SUPABASE_SERVICE_ROLE_KEY");
  }
  return createHash("sha256").update("futureui-access-token-v1:" + baseSecret).digest();
}

export function encryptAccessToken(rawToken: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(rawToken, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptAccessToken(ciphertext: string): string {
  const [ivB64, tagB64, dataB64] = ciphertext.split(".");
  if (!ivB64 || !tagB64 || !dataB64) {
    throw new Error("Corrupt access token payload");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivB64, "base64url")
  );
  decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64url")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function generateRawToken(scope: AccessTokenScope): {
  raw: string;
  hash: string;
  prefix: string;
  last4: string;
  ciphertext: string;
} {
  const prefix = scope === "yearly" ? "fui_y_" : "fui_s_";
  const raw = prefix + randomBytes(24).toString("base64url");
  return {
    raw,
    hash: hashAccessToken(raw),
    prefix,
    last4: raw.slice(-4),
    ciphertext: encryptAccessToken(raw),
  };
}

function formatMaskedToken(prefix: string, last4: string): string {
  return `${prefix}••••••••••••${last4}`;
}

function isUniqueViolation(error: { code?: string } | null): boolean {
  return error?.code === "23505";
}

function isMissingRelationOrFunction(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "42883" ||
    error.code === "PGRST205" ||
    error.code === "PGRST202"
  );
}

/**
 * Idempotently mints missing tokens for all verified entitlements belonging to a user:
 * - paid single-component checkout_orders -> unique 1-time token (fui_s_...)
 * - paid active yearly checkout_orders -> unique reusable account token (fui_y_...)
 * - legacy public.purchases (earlier buyers) -> unique 1-time token per bought slug
 * - legacy active public.subscriptions -> unique reusable account token
 */
export async function ensureUserTokens(userId: string): Promise<void> {
  const admin = premiumAdmin();
  const allowedModes = sandbox(userId) ? ["test", "live", "manual"] : ["live", "manual"];
  const now = Date.now();

  const [existingRes, ordersRes, purchasesRes, subsRes] = await Promise.all([
    admin
      .from("access_tokens")
      .select("id,source_type,slug,order_id,subscription_id,revoked_at")
      .eq("user_id", userId),
    admin
      .from("checkout_orders")
      .select("id,slug,plan_id,status,paid_at,payment_id,provider_order,mode")
      .eq("user_id", userId)
      .in("mode", allowedModes)
      .eq("status", "paid")
      .not("paid_at", "is", null)
      .not("payment_id", "is", null)
      .or("mode.eq.manual,provider_order.not.is.null"),
    admin.from("single_access").select("slug").eq("user_id", userId),
    admin
      .from("subscriptions")
      .select("id,plan_id,starts_at,expires_at,status")
      .eq("user_id", userId)
      .eq("status", "active"),
  ]);

  if (existingRes.error) {

    throw existingRes.error;
  }
  if (ordersRes.error) throw ordersRes.error;
  if (purchasesRes.error) throw purchasesRes.error;
  if (subsRes.error) throw subsRes.error;

  const existing = existingRes.data ?? [];
  const existingOrderIds = new Set(
    existing.map((row) => row.order_id).filter((v): v is string => Boolean(v))
  );
  const existingLegacySlugs = new Set(
    existing
      .filter((row) => row.source_type === "legacy_purchase" && row.slug)
      .map((row) => row.slug as string)
  );
  const existingSubIds = new Set(
    existing.map((row) => row.subscription_id).filter((v): v is string => Boolean(v))
  );

  const toInsert: Array<Record<string, unknown>> = [];

  for (const order of ordersRes.data ?? []) {
    if (existingOrderIds.has(order.id)) continue;
    if (order.slug) {
      const minted = generateRawToken("single");
      toInsert.push({
        user_id: userId,
        scope: "single",
        source_type: "single_order",
        slug: order.slug,
        order_id: order.id,
        token_hash: minted.hash,
        token_prefix: minted.prefix,
        token_last4: minted.last4,
        token_ciphertext: minted.ciphertext,
        max_downloads: 1,
        downloads_used: 0,
      });
    } else if (order.plan_id === "yearly" && order.paid_at) {
      const expiry = computeYearlyExpiry(order.paid_at);
      if (expiry.getTime() > now) {
        const minted = generateRawToken("yearly");
        toInsert.push({
          user_id: userId,
          scope: "yearly",
          source_type: "yearly_order",
          slug: null,
          order_id: order.id,
          token_hash: minted.hash,
          token_prefix: minted.prefix,
          token_last4: minted.last4,
          token_ciphertext: minted.ciphertext,
          max_downloads: null,
          downloads_used: 0,
        });
      }
    }
  }

  for (const purchase of purchasesRes.data ?? []) {
    if (!purchase.slug || existingLegacySlugs.has(purchase.slug)) continue;
    const minted = generateRawToken("single");
    toInsert.push({
      user_id: userId,
      scope: "single",
      source_type: "legacy_purchase",
      slug: purchase.slug,
      order_id: null,
      token_hash: minted.hash,
      token_prefix: minted.prefix,
      token_last4: minted.last4,
      token_ciphertext: minted.ciphertext,
      max_downloads: 1,
      downloads_used: 0,
    });
  }

  for (const sub of subsRes.data ?? []) {
    if (existingSubIds.has(sub.id)) continue;
    const startsAt = new Date(sub.starts_at).getTime();
    const expiresAt = sub.expires_at ? new Date(sub.expires_at).getTime() : null;
    if (startsAt <= now && (expiresAt === null || expiresAt > now)) {
      const minted = generateRawToken("yearly");
      toInsert.push({
        user_id: userId,
        scope: "yearly",
        source_type: "legacy_subscription",
        slug: null,
        order_id: null,
        subscription_id: sub.id,
        token_hash: minted.hash,
        token_prefix: minted.prefix,
        token_last4: minted.last4,
        token_ciphertext: minted.ciphertext,
        max_downloads: null,
        downloads_used: 0,
      });
    }
  }

  for (const row of toInsert) {
    const { error } = await admin.from("access_tokens").insert(row);
    if (error && !isUniqueViolation(error)) {
      throw error;
    }
  }
}

export async function listUserTokens(userId: string, reveal = false): Promise<AccessTokenSummary[]> {
  await ensureUserTokens(userId);
  return readTokenSummaries(userId, reveal);
}

// Owner inspection must never mint or reveal another account's credentials.
export function inspectUserTokens(userId: string) {
  return readTokenSummaries(userId, false);
}

async function readTokenSummaries(userId: string, reveal: boolean): Promise<AccessTokenSummary[]> {
  const admin = premiumAdmin();
  const allowedModes = sandbox(userId) ? ["test", "live", "manual"] : ["live", "manual"];
  const now = Date.now();

  const [tokensRes, ordersRes, subsRes, purchasesRes] = await Promise.all([
    admin
      .from("access_tokens")
      .select(
        `id,user_id,scope,source_type,slug,order_id,subscription_id,token_prefix,token_last4,max_downloads,downloads_used,created_at,consumed_at,last_used_at,paused_at,revoked_at${reveal ? ",token_ciphertext" : ""}`
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    admin
      .from("checkout_orders")
      .select("id,status,paid_at,mode,plan_id")
      .eq("user_id", userId)
      .in("mode", allowedModes),
    admin
      .from("subscriptions")
      .select("id,status,starts_at,expires_at")
      .eq("user_id", userId),
    admin.from("single_access").select("slug").eq("user_id", userId),
  ]);

  if (tokensRes.error) {

    throw tokensRes.error;
  }

  if (ordersRes.error) throw ordersRes.error;
  if (subsRes.error) throw subsRes.error;
  if (purchasesRes.error) throw purchasesRes.error;
  const purchased = new Set(purchasesRes.data.map(p => p.slug));
  const orderMap = new Map((ordersRes.data ?? []).map((o) => [o.id, o]));
  const subMap = new Map((subsRes.data ?? []).map((s) => [s.id, s]));

  const summaries: AccessTokenSummary[] = [];

  for (const row of (tokensRes.data ?? []) as unknown as RawTokenRow[]) {
    let status: AccessTokenStatus = "active";
    let expiresAt: string | null = null;

    if (row.revoked_at || (row.source_type === "legacy_purchase" && !purchased.has(row.slug))) {
      status = "revoked";
    } else if (row.order_id) {
      const order = orderMap.get(row.order_id);
      if (!order) {
        // Order belongs to a different mode (e.g. sandbox order while in live mode).
        continue;
      }
      if (order.status !== "paid" || !order.paid_at) {
        status = "revoked";
      } else if (row.scope === "yearly") {
        const exp = computeYearlyExpiry(order.paid_at);
        expiresAt = exp.toISOString();
        if (exp.getTime() <= now) status = "expired";
      }
    } else if (row.subscription_id) {
      const sub = subMap.get(row.subscription_id);
      if (!sub || sub.status !== "active" || new Date(sub.starts_at).getTime() > now) {
        status = "revoked";
      } else if (sub.expires_at) {
        expiresAt = sub.expires_at;
        if (new Date(sub.expires_at).getTime() <= now) status = "expired";
      }
    }

    if (row.paused_at && status === "active") status = "revoked";
    if (status === "active" && row.scope === "single" && row.max_downloads !== null) {
      if (row.downloads_used >= row.max_downloads) {
        status = "used";
      }
    }

    // Never serialize usable bearer credentials into Server Component props.
    const decrypted = reveal && status === "active" ? decryptAccessToken(row.token_ciphertext) : "";
    summaries.push({
      id: row.id,
      scope: row.scope,
      sourceType: row.source_type,
      slug: row.slug,
      orderId: row.order_id,
      token: decrypted,
      tokenPreview: formatMaskedToken(row.token_prefix, row.token_last4),
      maxDownloads: row.max_downloads,
      downloadsUsed: row.downloads_used,
      remainingDownloads:
        row.max_downloads === null ? null : Math.max(0, row.max_downloads - row.downloads_used),
      status,
      createdAt: row.created_at,
      consumedAt: row.consumed_at,
      lastUsedAt: row.last_used_at,
      expiresAt,
    });
  }

  return summaries;
}

export async function getOrderToken(
  userId: string,
  orderId: string
): Promise<AccessTokenSummary | null> {
  const tokens = await listUserTokens(userId);
  return tokens.find((t) => t.orderId === orderId) ?? null;
}

export async function revokeOrderTokens(orderId: string): Promise<void> {
  const admin = premiumAdmin();
  const { error } = await admin.rpc("revoke_order_access_tokens", { p_order: orderId });
  if (error) {
    throw error;
  }
}

export function getTokenErrorResponse(code: string, slug?: string | null): {
  code: string;
  status: number;
  message: string;
} {
  return {code, ...describeTokenError(code, slug)};
}

function describeTokenError(code: string, slug?: string | null) {
  switch (code) {
    case "TOKEN_EXHAUSTED":
      return {
        status: 403,
        message:
          "This single-use download token has already been used. Each single-component purchase includes 1 download token.",
      };
    case "WRONG_COMPONENT":
      return {
        status: 403,
        message: slug
          ? `This token is only valid for the '${slug}' component.`
          : "This token is not valid for the requested component.",
      };
    case "PLAN_EXPIRED":
      return {
        status: 403,
        message: "Your yearly plan token has expired or is no longer active.",
      };
    case "TOKEN_REVOKED":
    case "ENTITLEMENT_REVOKED":
      return {
        status: 403,
        message: "This token has been revoked because the associated purchase was refunded.",
      };
    case "COMPONENT_NOT_FOUND":
      return {
        status: 404,
        message: "Component not found or inactive.",
      };
    case "INVALID_TOKEN":
      return {
        status: 401,
        message: "Invalid access token. Check your Future UI Dashboard for your valid token.",
      };
    case "NO_ACCESS":
    default:
      return {
        status: 403,
        message: "No active access found for this component.",
      };
  }
}

export function isAccessTokensSchemaMissing(error: { code?: string; message?: string } | null): boolean {
  return isMissingRelationOrFunction(error);
}
