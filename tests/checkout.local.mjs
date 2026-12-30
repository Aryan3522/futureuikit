// Start Next.js on localhost:3000 first. No login or real order is needed.
import assert from "node:assert/strict";
import test from "node:test";

const origin = process.env.LOCAL_CHECKOUT_ORIGIN ?? "http://localhost:3000";

test("premium preview links to checkout", async () => {
  const res = await fetch(origin + "/components/kanban");
  assert.equal(res.status,200);
  const html = await res.text();
  assert.match(html,/href="\/checkout\/kanban"[^>]*>(?:<span>)?(?:Checkout|Check access|Get premium access)/);
  assert.ok(!html.includes("Join Discord for Access"));
});

test("signed-out visitors are redirected before checkout renders", async () => {
  for (const [path, target] of [
    ["/checkout","/login?checkout=catalog"],
    ["/checkout/kanban","/login?checkout=kanban"],
    ["/checkout/kanban?plan=yearly","/login?checkout=kanban&plan=yearly"],
    ["/checkout?component=bmw-m4","/login?checkout=bmw-m4"],
    ["/checkout?slug=https://example.org","/login?checkout=catalog"]
  ]) {
    const res = await fetch(origin + path, {redirect:"manual"});
    assert.equal(res.status,307,path);
    assert.equal(new URL(res.headers.get("location"),origin).href,origin+target);
    assert.match(res.headers.get("cache-control") ?? "",/no-store/);
  }
});

test("anonymous visitors cannot order, download, or forge a webhook", async () => {
  for (const [path,code] of [["/api/checkout",401],["/api/checkout/webhook",401],["/api/premium/kanban",401]]) {
    const options = path.startsWith("/api/checkout") ?
      {method:"POST",headers:{origin,"content-type":"application/json"},body:"{}"} : {};
    const res = await fetch(origin + path, {...options,redirect:"manual"});
    assert.equal(res.status,code,path);
  }
});

test("checkout refuses cross-origin and missing-origin requests", async () => {
  for(const source of ["https://unrelated.example", origin + ".example", null]) {
    const headers = {"content-type":"application/json"};
    if (source) headers.origin = source;
    const res = await fetch(origin + "/api/checkout", {method:"POST",headers,body:"{}"});
    assert.equal(res.status,403);
  }
});
