// Run in its own test process. All credentials and users are synthetic.
import {createServer} from "node:http";
import {once} from "node:events";
import {createBrowserClient, createServerClient} from "@supabase/ssr";
import assert from "node:assert/strict";
import {NextRequest} from "next/server";

const user = {id:"00000000-0000-4000-8000-000000000002",email:"checkout@example.test",aud:"authenticated",user_metadata:{}};
let refreshes = 0;
let orders = [];
const auth = createServer((req,res)=>{
  res.setHeader("Content-Type","application/json");
  const send = value => res.end(JSON.stringify(value));
  const path = req.url.split("?")[0];
  if (path === "/auth/v1/token") {
    if (req.url.includes("refresh_token")) refreshes++;
    return send({user,token_type:"bearer",access_token:"fixture-"+refreshes,
      refresh_token:"refresh-"+refreshes,expires_in:3600});
  }
  if (path === "/auth/v1/user" && req.headers.authorization === "Bearer fixture-"+refreshes) return send(user);
  if (path === "/auth/v1/logout") return res.writeHead(204).end();
  if (path === "/rest/v1/rpc/premium_library") return send([]);
  if (path === "/rest/v1/checkout_orders") {
    const q = new URL(req.url,"http://localhost").searchParams;
    return send(orders.filter(o => q.get("user_id")==="eq."+o.user_id &&
      q.get("mode").includes(o.mode) && (!q.has("status") || q.get("status")==="eq."+o.status)));
  }
  if (path === "/rest/v1/premium_components") return send([{slug:"kanban",title:"Kanban",component_prices:[{amount:999}]}]);
  if (path === "/rest/v1/component_prices") return send([{currency:"USD",amount:12},{currency:"INR",amount:999}]);
  if (path === "/rest/v1/plan_prices") return send([{currency:"INR",amount:4999},{currency:"USD",amount:59}]);
  res.statusCode=401;
  send({message:"Invalid session"});
});
auth.listen(0,"127.0.0.1");
await once(auth,"listening");
const url = "http://127.0.0.1:"+auth.address().port;
Object.assign(process.env,{
  NEXT_PUBLIC_SUPABASE_URL:url,NEXT_PUBLIC_SUPABASE_ANON_KEY:"fixture",
  SUPABASE_SERVICE_ROLE_KEY:"fixture",CHECKOUT_TEST_USER_ID:user.id,
  RAZORPAY_KEY_ID:"rzp_test_fixture",RAZORPAY_KEY_SECRET:"fixture",
  RAZORPAY_WEBHOOK_SECRET:"fixture",GITHUB_PREMIUM_TOKEN:"",NEXT_TELEMETRY_DISABLED:"1"
});
const jar = new Map();
const cookies = {
  getAll:()=>Array.from(jar,([name,value])=>({name,value})),
  setAll(items) {
    for (const {name,value,options} of items) {
      if (!value) jar.delete(name);
      else {
        assert.equal(options.path,"/");
        assert.ok(options.maxAge>0);
        jar.set(name,value);
      }
    }
  }
};
const browser = createBrowserClient(url,"fixture",{cookies,isSingleton:false});
const {proxy} = await import("../src/proxy.ts");
const {offers} = await import("../src/lib/premium/checkout.ts");
const {sandbox} = await import("../src/lib/premium/mode.ts");
const {hasPremiumAccess} = await import("../src/lib/premium/has-access.ts");
const origin = "http://127.0.0.1:3158";
const read = async path=>{
  const request = new NextRequest(origin+path,{headers:{
    cookie:[...jar].map(([k,v])=>k+"="+v).join("; ")
  }});
  const response = await proxy(request);
  for (const {name,value} of response.cookies.getAll()) {
    if (name.startsWith("sb-")) value ? jar.set(name,value) : jar.delete(name);
  }
  return {response,request};
};
try {
  const checkout="/checkout/kanban?plan=yearly";
  const login="/login?checkout=kanban&plan=yearly";
  const redirects = async (path,target)=>{
    const {response}=await read(path);
    assert.equal(response.status,307);
    assert.equal(new URL(response.headers.get("location"),origin).pathname+new URL(response.headers.get("location"),origin).search,target);
    assert.match(response.headers.get("cache-control")??"",/no-store/);
  };
  await redirects(checkout,login);
  await redirects("/checkout","/login?checkout=catalog");
  const result=await browser.auth.signInWithPassword({email:user.email,password:"fixture-only"});
  assert.ifError(result.error);
  assert.ok(jar.size);
  const checkPage=async()=>{
    const {response,request}=await read(checkout);
    assert.equal(response.status,200);
    assert.equal(response.headers.get("x-middleware-next"),"1");
    assert.ok(jar.size);
    for(const [name,value] of jar) assert.equal(request.cookies.get(name)?.value,value);
    const server = createServerClient(url,"fixture",{
      cookies:{getAll:()=>request.cookies.getAll(),setAll:()=>assert.fail("Unexpected second refresh")}
    });
    const verified = await server.auth.getUser();
    assert.equal(verified.data.user?.id,user.id);
    assert.ok(sandbox(user.id));
    assert.equal(sandbox("unrelated"),false);
    const prices = await offers(user.id,"kanban");
    assert.equal(prices.singleUsd,1200);
    assert.equal(prices.yearlyUsd,5900);
    assert.equal(prices.single,99900);
    assert.equal(prices.yearly,499900);
    assert.match(response.headers.get("cache-control")??"",/no-store/);
  };
  await checkPage();
  const paid = {user_id:user.id,mode:"test",slug:"kanban",status:"paid",paid_at:new Date().toISOString()};
  orders = [paid];
  assert.equal(await hasPremiumAccess(user.id,"kanban"),true);
  assert.equal((await offers(user.id,"kanban")).single,0);
  assert.equal(await hasPremiumAccess("other","kanban"),false);
  process.env.VERCEL_ENV = "production";
  assert.equal(await hasPremiumAccess(user.id,"kanban"),false);
  orders = [{...paid,mode:"live",plan_id:"yearly",slug:null}];
  assert.equal(await hasPremiumAccess(user.id,"kanban"),true);
  orders[0].status = "refunded";
  assert.equal(await hasPremiumAccess(user.id,"kanban"),false);
  delete process.env.VERCEL_ENV;
  orders = [];
  await redirects("/login?checkout=catalog","/checkout");
  await redirects("/login?checkout=https://example.org","/dashboard");
  await checkPage();
  const expire=()=>{
    const [name,value]=[...jar][0];
    const session=JSON.parse(Buffer.from(value.slice(7),"base64url").toString());
    session.expires_at=1;
    jar.set(name,"base64-"+Buffer.from(JSON.stringify(session)).toString("base64url"));
  };
  expire();
  await redirects(login,checkout);
  assert.equal(refreshes,1);
  await checkPage();
  assert.equal(refreshes,1,"Redirect should have preserved the rotated cookie");
  expire();
  await checkPage();
  assert.equal(refreshes,2);
  await checkPage();
  assert.equal(refreshes,2,"Page refresh should preserve the rotated cookie");
  assert.ifError((await browser.auth.signOut({scope:"local"})).error);
  assert.equal(jar.size,0);
  await redirects(checkout,login);
  console.log("Session checks passed");
} catch(error) {
  console.error(error);
  process.exitCode=1;
} finally {
  auth.close();
  auth.closeAllConnections();
}
