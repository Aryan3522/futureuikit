import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

test("premium source history is private, scoped to the effective order and separate from checkout", async () => {
  const db = new PGlite();
  const user = "00000000-0000-4000-8000-000000000001";
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;" +
      "create schema auth; create table auth.users(id uuid primary key);" +
      "create function auth.uid() returns uuid language sql as $$ select null::uuid $$;" +
      "alter default privileges in schema public grant all on tables to service_role;");
    await db.query("insert into auth.users values ($1)", [user]);
    for (const name of ["schema","seed","access","checkout-orders","source-access"]) {
      await db.exec(readFileSync("supabase/"+name+".sql","utf8"));
    }
    const record = async (slug,action="view",allowTest=false) =>
      (await db.query("select record_source_access($1,$2,'release', $3,$4) id",[user,slug,action,allowTest])).rows[0].id;
    await db.exec("set role service_role");
    assert.equal(await record("kanban"),null);
    await db.query("insert into checkout_orders(user_id,mode,slug,amount,provider_order,payment_id,status,paid_at) values ($1,'test','kanban',99900,'a','pay_a','paid',now())",[user]);
    assert.equal(await record("kanban"),null);
    const first = await record("kanban","view",true);
    assert.ok(first);
    await db.query("update premium_source_events set browser_confirmed_at=now() where id=$1 and user_id=$2 and browser_confirmed_at is null",[first,user]);
    await db.exec("update checkout_orders set mode='live'");
    await db.query("insert into checkout_orders(user_id,mode,plan_id,amount,provider_order,payment_id,status,paid_at) values ($1,'live','yearly',499900,'b','pay_b','paid',now())",[user]);
    assert.ok(await record("kanban","download"));
    assert.ok(await record("bmw-m4"));
    await db.exec("update checkout_orders set status='refunded' where provider_order='a'");
    assert.ok(await record("kanban"));
    await db.exec("update checkout_orders set paid_at=now()-interval '2 years' where provider_order='b'");
    assert.equal(await record("kanban"),null);
    const rows = (await db.query("select e.action, e.grant_type, o.provider_order, e.browser_confirmed_at from premium_source_events e join checkout_orders o on o.id=e.order_id order by e.recorded_at")).rows;
    assert.deepEqual(rows.map(r=>[r.action,r.grant_type,r.provider_order]),[
      ["view","single","a"],["download","single","a"],["view","yearly","b"],["view","yearly","b"]
    ]);
    assert.ok(rows[0].browser_confirmed_at);
    assert.equal(rows[1].browser_confirmed_at,null);
    await db.query("insert into purchases(user_id,slug,currency,amount_paid) values ($1,'kanban','INR',999)",[user]);
    assert.ok(await record("kanban"));
    await assert.rejects(record("kanban","preview"));
    for(const role of ["authenticated","anon"]){
      await db.exec("reset role; set role "+role);
      await assert.rejects(record("kanban"));
      await assert.rejects(db.query("select * from premium_source_events"));
    }
  } finally {await db.close()}
});
