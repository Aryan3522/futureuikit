import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { testAccess } from "../src/lib/premium/test-orders.ts";
import { signed, paymentState, webhook } from "../src/lib/premium/verification.ts";

test("signatures cover exact bytes", () => {
  const signature = createHmac("sha256","test").update("order|payment").digest("hex");
  assert.ok(signed("order|payment",signature,"test"));
  assert.ok(!signed("order|other",signature,"test"));
  assert.ok(!signed("order|payment",null,"test"));
  assert.ok(!signed("order|payment",signature,"wrong"));
});

test("only matching captured payments unlock", () => {
  const p = {id:"pay_1", order_id:"order_1", currency:"INR", captured:true,
    amount:99900, amount_refunded:0, status:"captured"};
  const check = changes => paymentState({...p,...changes},p.id,p.order_id,p.amount);
  assert.equal(check({}),"paid");
  assert.equal(check({status:"authorized"}),"pending");
  for (const changes of [{amount:1},{order_id:"other"},{currency:"USD"},{id:"other"}])
    assert.throws(()=>check(changes));
  assert.equal(check({status:"refunded",amount_refunded:99900}),"refunded");
});

test("database grants, expiry, duplicate delivery and refunds", async () => {
  const {PGlite} = await import("@electric-sql/pglite");
  const db = new PGlite();
  const id = "00000000-0000-4000-8000-000000000001";
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create table auth.users(id uuid primary key);
      insert into auth.users values ('${id}');
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
      alter default privileges in schema public grant all on tables to service_role;`);
    for (const name of ["schema","seed","access","checkout-orders","checkout"])
      await db.exec(readFileSync("supabase/"+name+".sql","utf8"));
    await db.exec(`set role service_role;
      insert into checkout_orders(user_id,slug,plan_id,amount,provider_order) values
      ('${id}','kanban',null,99900,'a'), ('${id}',null,'yearly',499900,'b');`);
    const access = async slug => (await db.query("select has_premium_access($1,$2) ok",[id,slug])).rows[0].ok;
    const settle = (order, refund=false, amount=order==="a"?99900:499900) =>
      db.query("select settle_test_checkout($1,$2,$3,$4)",[order,"pay_"+order,amount,refund]);
    assert.equal(await access("kanban"),false);
    await assert.rejects(settle("a",false,1));
    await settle("a"); await settle("a");
    const state = async order => (await db.query("select status from checkout_orders where provider_order=$1",[order])).rows[0].status;
    assert.equal(await state("a"),"paid");
    assert.equal(await access("kanban"),false);
    await settle("b"); await settle("b");
    assert.equal(await access("bmw-m4"),false);
    await settle("b",true); await settle("a",true); await settle("a");
    assert.equal(await state("a"),"refunded");
    assert.equal(await state("b"),"refunded");
    await db.query("insert into checkout_orders(mode,user_id,slug,amount,provider_order) values ('live',$1,'kanban',99900,'live')",[id]);
    await assert.rejects(settle("live",false,99900));
    await db.query("insert into subscriptions(user_id,plan_id,expires_at) values ($1,'yearly',now()+interval '1 year')",[id]);
    assert.equal(await access("bmw-m4"),true);
    await db.exec("update subscriptions set expires_at = now() - interval '1 day'");
    assert.equal(await access("bmw-m4"),false);
    // Exercise signed sample events through the same SQL used by the webhook.
    await db.query("insert into checkout_orders(user_id,slug,amount,provider_order) values ($1,'kanban',99900,'sample')",[id]);
    const deliverSample = async (refund, key = "local-only") => {
      const payment = {id:"pay_sample",order_id:"sample",currency:"INR",amount:99900,
        captured:true,status:refund ? "refunded" : "captured",amount_refunded:refund ? 99900 : 0};
      const body = JSON.stringify(refund
        ? {event:"refund.processed",payload:{refund:{entity:{payment_id:payment.id}}}}
        : {event:"payment.captured",payload:{payment:{entity:payment}}});
      const signature = createHmac("sha256",key).update(body).digest("hex");
      const request = new Request("http://localhost/api/checkout/webhook", {
        method:"POST",body,headers:{"x-razorpay-signature":signature}
      });
      const result = await webhook(request,"local-only",async (paymentId) => {
        const status = paymentState(payment,paymentId,"sample",99900);
        return (await settle("sample",status === "refunded",99900)).rows[0].settle_test_checkout;
      });
      return result.status;
    };
    assert.equal(await deliverSample(false,"invalid"),401);
    assert.equal(await state("sample"),"pending");
    assert.equal(await deliverSample(false),204);
    assert.equal(await deliverSample(false),204);
    assert.equal(await state("sample"),"paid");
    assert.equal(await access("kanban"),false);
    assert.equal(await deliverSample(true),204);
    assert.equal(await deliverSample(false),204);
    assert.equal(await state("sample"),"refunded");
    await db.exec("reset role; set role authenticated");
    await assert.rejects(settle("a"));
  } finally { await db.close(); }
});

test("webhooks authenticate before settlement, dispatch refunds and retry pending events", async () => {
  const seen = [];
  const deliver = (event, status, secret="test") => {
    const body = JSON.stringify({event,payload:{
      payment:{entity:{id:"pay_1"}},refund:{entity:{payment_id:"pay_2"}}
    }});
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    return webhook(new Request("https://example.test", {method:"POST",body,
      headers:{"x-razorpay-signature":signature}}), "test", async (id,refund)=>{
      seen.push([id,refund]);
      return status;
    });
  };
  assert.equal((await deliver("payment.captured","paid","wrong")).status,401);
  assert.equal((await deliver("unknown","pending")).status,204);
  assert.equal((await deliver("payment.captured","pending")).status,503);
  assert.equal((await deliver("payment.captured","paid")).status,204);
  assert.equal((await deliver("refund.processed","refunded")).status,204);
  assert.deepEqual(seen,[["pay_1",false],["pay_1",false],["pay_2",true]]);
});

test("simulated access respects the product, refunds and calendar-year expiry", () => {
  const single = {slug:"kanban",status:"paid",paid_at:"2024-02-29T12:00:00Z"};
  const year = {...single, slug:null, plan_id:"yearly"};
  assert.equal(testAccess([single],"other").single,false);
  assert.equal(testAccess([single],"kanban").single,true);
  assert.equal(testAccess([{...single,status:"refunded"}],"kanban").single,false);
  assert.equal(testAccess([year],"other",Date.parse("2025-02-28T11:59:59Z")).yearly,true);
  assert.equal(testAccess([year],"other",Date.parse("2025-02-28T12:00:00Z")).yearly,false);
});
