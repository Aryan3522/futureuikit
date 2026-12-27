// Start Next.js on localhost:3000 first. No login or real order is needed.
import assert from "node:assert/strict";
import test from "node:test";

const origin = "http://localhost:3000";

test("preview links to the local checkout and order review keeps the plan", async () => {
  for (const [path, pattern] of [
    ["/components/kanban", /href="\/checkout\/kanban"[^>]*>Checkout/],
    ["/checkout", /href="\/checkout\/kanban"/],
    ["/checkout/kanban", /checkout=kanban&amp;plan=single/],
    ["/checkout/kanban?plan=yearly", /checkout=kanban&amp;plan=yearly/],
    ["/checkout/bmw-m4", /checkout=bmw-m4&amp;plan=single/],
  ]) {
    const res = await fetch(origin + path, { redirect:"manual" });
    assert.equal(res.status,200,path);
    const html = await res.text();
    assert.ok(pattern.test(html),path);
    assert.ok(!html.includes("Join Discord for Access"),path);
  }
});

test("anonymous visitors cannot order, download, or forge a webhook", async () => {
  for (const [path,code] of [["/api/checkout",403],["/api/checkout/webhook",401],["/api/premium/kanban",401]]) {
    const options = path.startsWith("/api/checkout") ?
      {method:"POST",headers:{origin,"content-type":"application/json"},body:"{}"} : {};
    const res = await fetch(origin + path, {...options,redirect:"manual"});
    assert.equal(res.status,code,path);
  }
});
