import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

// In-memory only. No network, Supabase credentials or customer records.
test("manual payments require verification and issue one revocable grant per order", async () => {
  const db = new PGlite();
  const buyer = randomUUID(), admin = randomUUID(), owner = randomUUID();
  const first = async (sql, args = []) => (await db.query(sql,args)).rows[0];
  const request = async (kind = "single", amount = 99900) => (await first(
    "select request_manual_order($1,'buyer@example.invalid','kanban',$2,$3) as id",
    [buyer,kind,amount])).id;
  const change = (id, actor, action, expected, data = {}) => db.query(
    "select transition_manual_order($1,$2,$3,$4)",
    [id,actor,action,JSON.stringify({expected,...data})]);
  const claim = async (slug) => (await first(
    "select consume_entitlement_token($1,$2,'fixture','view',false) as result",[buyer,slug])).result;
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, deleted_at timestamptz);
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
      alter default privileges in schema public grant all on tables to service_role;`);
    await db.query("insert into auth.users(id,email,email_confirmed_at) values ($1,'buyer@example.invalid',now()), ($2,'staff@example.invalid',now()), ($3,'owner@example.invalid',now())", [buyer,admin,owner]);
    for (const name of ["schema","seed","access","checkout-orders","source-access","access-tokens","manual-orders","owner-dashboard"]) {
      await db.exec(readFileSync("supabase/" + name + ".sql","utf8"));
    }
    await db.query("insert into site_roles(user_id,role) values($1,'owner')",[owner]);
    await db.exec("set role service_role");
    const assign = (actor,subject,previous,role) => db.query(
      "select change_site_role($1,$2,$3,$4)",[actor,subject,previous,role]);
    await assert.rejects(assign(buyer,admin,null,"admin"));
    await assert.rejects(assign(owner,owner,"owner","remove"));
    await assert.rejects(assign(owner,admin,null,"owner"));
    await assign(owner,admin,null,"viewer");
    await assert.rejects(db.query("select * from owner_directory($1,null)",[admin]));
    await assert.rejects(db.query("update site_roles set role='admin'"));
    await assign(owner,admin,"viewer","reviewer");
    await assert.rejects(request("single",1));
    for (const kind of ["single","yearly"]) {
      const single = kind === "single";
      const amount = single ? 99900 : 499900;
      const id = await request(kind,amount);
      assert.equal(await request(kind,amount),id);
      await assert.rejects(db.query("insert into checkout_orders(mode,user_id,slug,amount) values('live',$1,'kanban',99900)",[buyer]));
      await assert.rejects(change(id,admin,"awaiting_payment","requested",{url:"https://example.invalid"}));
      await change(id,admin,"awaiting_payment","requested",{url:"https://rzp.io/rzp/" + kind});
      await assert.rejects(change(id,admin,"review","awaiting_payment"));
      await change(id,buyer,"review","awaiting_payment");
      assert.equal((await claim("kanban")).ok,false);
      const paidAt = (await first("select now() as ts")).ts;
      const token = { hash:createHash("sha256").update(id).digest("hex"), prefix:single ? "fui_s_" : "fui_y_", last4:"abcd", ciphertext:"fixture" };
      const data = { reference:"pay_fixture" + kind, paidAt, amount, token };
      const approve = (input, actor = admin) => change(id,actor,"approved","verification_pending",input);
      await assert.rejects(approve(data,buyer));
      await assert.rejects(approve({...data,amount:1}));
      await assert.rejects(approve({...data,token:{}}));
      assert.equal((await first("select status from checkout_orders where id=$1",[id])).status,"pending");
      await approve(data);
      await approve(data);
      assert.equal((await first("select count(*)::int as n from access_tokens where order_id=$1",[id])).n,1);
      assert.equal((await claim("bmw-m4")).ok,!single);
      assert.equal((await claim("kanban")).ok,true);
      assert.equal((await claim("kanban")).ok,!single);
      await assert.rejects(change(id,admin,"refunded","approved",{reference:"refund_" + kind}));
      await assign(owner,admin,"reviewer","admin");
      await change(id,admin,"refunded","approved",{reference:"refund_" + kind});
      await assign(owner,admin,"admin","remove");
      await assign(owner,admin,null,"reviewer");
      assert.equal((await claim("kanban")).ok,false);
      assert.equal((await first("select count(*)::int as n from manual_order_events where order_id=$1",[id])).n,5);
      await assert.rejects(approve(data));
    }
    for (const role of ["anon","authenticated"]) {
      await db.exec("reset role; set role " + role);
      await assert.rejects(db.query("select * from site_roles"));
      await assert.rejects(assign(owner,admin,"reviewer","admin"));
      await assert.rejects(db.query("select * from manual_orders"));
      await assert.rejects(request());
      await assert.rejects(change(randomUUID(),admin,"approved","requested"));
    }
  } finally { await db.close(); }
});
