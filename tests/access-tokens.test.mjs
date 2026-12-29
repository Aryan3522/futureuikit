import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const sha256 = (s) => createHash("sha256").update(s).digest("hex");

test("single-component tokens work once for the bought slug; yearly tokens work across all active premium components", async () => {
  const db = new PGlite();
  const alice = "00000000-0000-4000-8000-000000000001";
  const bob = "00000000-0000-4000-8000-000000000002";
  const carol = "00000000-0000-4000-8000-000000000003";

  try {
    await db.exec(
      "create role anon; create role authenticated; create role service_role bypassrls;" +
        "create schema auth; create table auth.users(id uuid primary key);" +
        "create function auth.uid() returns uuid language sql as $$ select null::uuid $$;" +
        "alter default privileges in schema public grant all on tables to service_role;"
    );
    await db.query("insert into auth.users values ($1), ($2), ($3)", [alice, bob, carol]);

    for (const name of ["schema", "seed", "access", "checkout-orders", "source-access", "access-tokens"]) {
      await db.exec(readFileSync("supabase/" + name + ".sql", "utf8"));
    }

    await db.exec("set role service_role");
    assert.equal((await db.query("select source_delivery_ready() as ready")).rows[0].ready, true);

    const claim = async (raw, slug, action = "download", allowTest = false) =>
      (
        await db.query(
          "select claim_access_token($1,$2,'rel-1',$3,$4) as res",
          [sha256(raw), slug, action, allowTest]
        )
      ).rows[0].res;

    const consume = async (user, slug, action = "download", allowTest = false) =>
      (
        await db.query(
          "select consume_entitlement_token($1,$2,'rel-1',$3,$4) as res",
          [user, slug, action, allowTest]
        )
      ).rows[0].res;

    // 1. Alice buys `kanban` (single component order) -> unique 1-time token
    const aliceOrder = (
      await db.query(
        "insert into checkout_orders(user_id,mode,slug,amount,provider_order,payment_id,status,paid_at) " +
          "values ($1,'live','kanban',99900,'ord_alice','pay_alice','paid',now()) returning id",
        [alice]
      )
    ).rows[0].id;

    const aliceRaw = "fui_s_" + "a".repeat(32);
    await db.query(
      "insert into access_tokens(user_id,scope,source_type,slug,order_id,token_hash,token_prefix,token_last4,token_ciphertext,max_downloads) " +
        "values ($1,'single','single_order','kanban',$2,$3,'fui_s_','aaaa','enc',1)",
      [alice, aliceOrder, sha256(aliceRaw)]
    );

    // Wrong component must fail and NOT consume the token
    const wrongSlug = await claim(aliceRaw, "bmw-m4");
    assert.equal(wrongSlug.ok, false);
    assert.equal(wrongSlug.code, "WRONG_COMPONENT");

    // First valid download succeeds and consumes token
    const attempts = await Promise.all([
      claim(aliceRaw, "kanban"),
      consume(alice, "kanban", "view"),
    ]);
    assert.equal(attempts.filter(result => result.ok).length, 1);
    assert.equal(attempts.find(result => !result.ok).code, "TOKEN_EXHAUSTED");
    const firstDownload = attempts.find(result => result.ok);
    assert.equal(firstDownload.ok, true);
    assert.equal(firstDownload.downloads_used, 1);
    assert.equal(firstDownload.max_downloads, 1);

    // Second attempt via token fails
    const secondDownload = await claim(aliceRaw, "kanban");
    assert.equal(secondDownload.ok, false);
    assert.equal(secondDownload.code, "TOKEN_EXHAUSTED");

    // Browser session cannot bypass the exhausted single-use token
    const browserBypass = await consume(alice, "kanban");
    assert.equal(browserBypass.ok, false);
    assert.equal(browserBypass.code, "TOKEN_EXHAUSTED");

    // 2. Bob bought `bmw-m4` earlier (legacy purchases table) -> gets scoped 1-time token
    await db.query(
      "insert into purchases(user_id,slug,currency,amount_paid) values ($1,'bmw-m4','INR',1499)",
      [bob]
    );
    const bobRaw = "fui_s_" + "b".repeat(32);
    await db.query(
      "insert into access_tokens(user_id,scope,source_type,slug,token_hash,token_prefix,token_last4,token_ciphertext,max_downloads) " +
        "values ($1,'single','legacy_purchase','bmw-m4',$2,'fui_s_','bbbb','enc',1)",
      [bob, sha256(bobRaw)]
    );

    // Bob cannot access `kanban` (did not buy it)
    const bobWrong = await claim(bobRaw, "kanban");
    assert.equal(bobWrong.ok, false);
    assert.equal(bobWrong.code, "WRONG_COMPONENT");

    // Bob downloads `bmw-m4` once via browser cookie -> consumes Bob's single token
    const bobBrowser = await consume(bob, "bmw-m4");
    assert.equal(bobBrowser.ok, true);
    assert.equal(bobBrowser.scope, "single");

    // Bob's token is now exhausted
    const bobAfter = await claim(bobRaw, "bmw-m4");
    assert.equal(bobAfter.ok, false);
    assert.equal(bobAfter.code, "TOKEN_EXHAUSTED");

    // 3. Carol buys yearly plan -> reusable account token for ALL active premium components
    const carolOrder = (
      await db.query(
        "insert into checkout_orders(user_id,mode,plan_id,amount,provider_order,payment_id,status,paid_at) " +
          "values ($1,'live','yearly',499900,'ord_carol','pay_carol','paid',now()) returning id",
        [carol]
      )
    ).rows[0].id;
    const carolRaw = "fui_y_" + "c".repeat(32);
    await db.query(
      "insert into access_tokens(user_id,scope,source_type,order_id,token_hash,token_prefix,token_last4,token_ciphertext,max_downloads) " +
        "values ($1,'yearly','yearly_order',$2,$3,'fui_y_','cccc','enc',null)",
      [carol, carolOrder, sha256(carolRaw)]
    );

    assert.equal((await claim(carolRaw, "kanban", "view")).ok, true);
    assert.equal((await claim(carolRaw, "kanban", "download")).ok, true);
    assert.equal((await claim(carolRaw, "bmw-m4", "view")).ok, true);
    assert.equal((await claim(carolRaw, "bmw-m4", "download")).ok, true);
    assert.equal((await consume(carol, "bmw-m4", "download")).ok, true);

    // Refund immediately revokes yearly token
    await db.query("update checkout_orders set status='refunded' where id=$1", [carolOrder]);
    const carolRefunded = await claim(carolRaw, "kanban");
    assert.equal(carolRefunded.ok, false);
    assert.equal(carolRefunded.code, "TOKEN_REVOKED");

    // 4. Anon and authenticated roles cannot read access_tokens or invoke RPCs
    for (const role of ["authenticated", "anon"]) {
      await db.exec("reset role; set role " + role);
      await assert.rejects(db.query("select * from access_tokens"));
      await assert.rejects(claim(carolRaw, "kanban"));
      await assert.rejects(consume(carol, "kanban"));
    }
  } finally {
    await db.close();
  }
});
