import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { UpiPayment } from "../src/components/checkout/upi-payment.tsx";

test("UPI QR and app link share the order amount and fixed deadline", () => {
  const start = Date.UTC(2026,1,1);
  const props = { id:"00000000-0000-4000-8000-000000000001", recipient:"merchant@test", amount:79900,
    until:new Date(start+300000).toISOString() };
  const render = elapsed => renderToStaticMarkup(createElement(UpiPayment,{...props,serverNow:start+elapsed}));
  const html = render(0);
  assert.match(html, /<svg/);
  const url = new URL(html.match(/href="([^"]+)"/)[1].replaceAll("&amp;","&"));
  assert.equal(url.protocol,"upi:");
  assert.equal(url.searchParams.get("am"),"799.00");
  assert.equal(url.searchParams.get("pa"),props.recipient);
  assert.equal(url.searchParams.get("cu"),"INR");
  assert.equal(url.searchParams.get("tr"),props.id.replaceAll("-",""));
  assert.match(html,/5:00/);
  assert.match(render(180000),/2:00/);
  assert.match(render(300001),/Standard review/);
});
