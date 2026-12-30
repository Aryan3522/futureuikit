#!/usr/bin/env node
/**
 * One-time, idempotent backfill script to issue unique Future UI access tokens
 * for all earlier buyers (legacy `purchases`, active legacy `subscriptions`,
 * and existing paid `checkout_orders`).
 *
 * Usage:
 *   node bin/backfill-access-tokens.mjs [--dry-run]
 */
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import env from "@next/env";
import { createClient } from "@supabase/supabase-js";

env.loadEnvConfig(process.cwd(), true);

if (process.argv.slice(2).some(arg => arg !== "--dry-run")) throw Error("Expected only --dry-run or no arguments.");
const dryRun = process.argv.includes("--dry-run");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("ERROR: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
  process.exit(1);
}

const encBase = process.env.ACCESS_TOKEN_ENCRYPTION_KEY?.trim() || serviceKey.trim();
const encKey = createHash("sha256").update("futureui-access-token-v1:" + encBase).digest();

function mint(scope) {
  const prefix = scope === "yearly" ? "fui_y_" : "fui_s_";
  const raw = prefix + randomBytes(24).toString("base64url");
  const hash = createHash("sha256").update(raw).digest("hex");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encKey, iv);
  const encrypted = Buffer.concat([cipher.update(raw, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const ciphertext = `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
  return { hash, prefix, last4: raw.slice(-4), ciphertext };
}

function yearlyExpiry(paidAt) {
  const end = new Date(paidAt);
  const month = end.getUTCMonth();
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  if (month !== end.getUTCMonth()) end.setUTCDate(0);
  return end;
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const now = Date.now();

async function allRows(query) {
  const data = [];
  for (;;) {
    const page = await query.range(data.length, data.length + 499);
    if (page.error || !page.data.length) return { data, error: page.error };
    data.push(...page.data);
  }
}

const [existingRes, ordersRes, purchasesRes, subsRes] = await Promise.all([
  admin.from("access_tokens").select("user_id,source_type,slug,order_id,subscription_id").order("id"),
  admin
    .from("checkout_orders")
    .select("id,user_id,slug,plan_id,paid_at,mode")
    .order("id").eq("status", "paid")
    .not("paid_at", "is", null)
    .not("payment_id", "is", null)
    .not("provider_order", "is", null),
  admin.from("purchases").select("user_id,slug").order("id"),
  admin.from("subscriptions").select("id,user_id,starts_at,expires_at,status").order("id").eq("status", "active"),
].map(allRows));

for (const res of [existingRes, ordersRes, purchasesRes, subsRes]) {
  if (res.error) {
    console.error("ERROR:", res.error.message);
    process.exit(1);
  }
}

const existingOrderIds = new Set(existingRes.data.map((r) => r.order_id).filter(Boolean));
const existingLegacyPurchases = new Set(
  existingRes.data.filter((r) => r.source_type === "legacy_purchase").map((r) => `${r.user_id}:${r.slug}`)
);
const existingSubIds = new Set(existingRes.data.map((r) => r.subscription_id).filter(Boolean));

const pending = [];

for (const o of ordersRes.data) {
  const eligibleTest = o.mode === "test" && o.user_id === process.env.CHECKOUT_TEST_USER_ID &&
    process.env.VERCEL_ENV !== "production" && process.env.CONTEXT !== "production" && process.env.RAZORPAY_MODE !== "live" &&
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
    process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET;
  if (o.mode !== "live" && !eligibleTest) continue;
  if (existingOrderIds.has(o.id)) continue;
  if (o.slug) {
    const t = mint("single");
    pending.push({
      user_id: o.user_id,
      scope: "single",
      source_type: "single_order",
      slug: o.slug,
      order_id: o.id,
      token_hash: t.hash,
      token_prefix: t.prefix,
      token_last4: t.last4,
      token_ciphertext: t.ciphertext,
      max_downloads: 1,
      downloads_used: 0,
    });
  } else if (o.plan_id === "yearly" && yearlyExpiry(o.paid_at).getTime() > now) {
    const t = mint("yearly");
    pending.push({
      user_id: o.user_id,
      scope: "yearly",
      source_type: "yearly_order",
      slug: null,
      order_id: o.id,
      token_hash: t.hash,
      token_prefix: t.prefix,
      token_last4: t.last4,
      token_ciphertext: t.ciphertext,
      max_downloads: null,
      downloads_used: 0,
    });
  }
}

for (const p of purchasesRes.data) {
  if (existingLegacyPurchases.has(`${p.user_id}:${p.slug}`)) continue;
  const t = mint("single");
  pending.push({
    user_id: p.user_id,
    scope: "single",
    source_type: "legacy_purchase",
    slug: p.slug,
    order_id: null,
    token_hash: t.hash,
    token_prefix: t.prefix,
    token_last4: t.last4,
    token_ciphertext: t.ciphertext,
    max_downloads: 1,
    downloads_used: 0,
  });
}

for (const s of subsRes.data) {
  if (existingSubIds.has(s.id)) continue;
  const start = new Date(s.starts_at).getTime();
  const exp = s.expires_at ? new Date(s.expires_at).getTime() : null;
  if (start <= now && (exp === null || exp > now)) {
    const t = mint("yearly");
    pending.push({
      user_id: s.user_id,
      scope: "yearly",
      source_type: "legacy_subscription",
      slug: null,
      order_id: null,
      subscription_id: s.id,
      token_hash: t.hash,
      token_prefix: t.prefix,
      token_last4: t.last4,
      token_ciphertext: t.ciphertext,
      max_downloads: null,
      downloads_used: 0,
    });
  }
}

console.log(`Found ${pending.length} missing token(s) to issue${dryRun ? " (dry run)" : ""}.`);
if (dryRun || pending.length === 0) process.exit(0);

let created = 0;
let skipped = 0;
for (const row of pending) {
  const { error } = await admin.from("access_tokens").insert(row);
  if (!error) created++;
  else if (error.code === "23505") skipped++;
  else {
    process.exitCode = 1;
    console.error("Token insertion failed", row.source_type, error.code);
  }
}

console.log(`Done. Created: ${created}, already existed: ${skipped}.`);
