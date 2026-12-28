"use client";

import { checkoutLogin } from "@/lib/premium/return-path";
import Script from "next/script";
import { useState } from "react";

type Gateway = new (options: Record<string, unknown>) => { open(): void };
type Result = { razorpay_payment_id: string; razorpay_signature: string };
const money = (amount: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 0
}).format(amount / 100);

async function post(body: object) {
  const res = await fetch("/api/checkout", {
    method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
  });
  if (res.status === 401) throw new Error("Session expired");
  if (!res.ok) throw Error("Checkout failed");
  return res.json();
}

export function Checkout({test, account, slug, title, single, yearly, yearlySelected}: {
  test: boolean; account: string; yearlySelected: boolean;
  slug: string; title: string; single: number; yearly: number;
}) {
  const [kind, choose] = useState(single && !(yearlySelected && yearly) ? "single" : "yearly");
  const [state, set] = useState("loading");
  const amount = kind === "single" ? single : yearly;
  const busy = !["ready","failed","closed"].includes(state);
  async function pay() {
    set("opening");
    try {
      const Gateway = (window as Window & {Razorpay?: Gateway}).Razorpay;
      if (!Gateway) throw Error();
      const {id, status, ...options} = await post({account, slug, kind, amount});
      if (status === "processing") return set("pending");
      if (status) return window.location.reload();
      new Gateway({
        ...options, name: "MendSpire", description: "Future UI · " + (kind === "single" ? title : "Yearly all-access"),
        modal: { ondismiss: () => set(current => current === "opening" ? "closed" : current) },
        handler: async ({razorpay_payment_id, razorpay_signature}: Result) => {
          set("checking");
          try {
            const result = await post({action:"verify", id, razorpay_payment_id, razorpay_signature});
            if (result.status === "paid") {
              window.location.reload();
              return;
            }
          } catch { /* A webhook can still complete the order. */ }
          set("pending");
        }
      }).open();
    } catch (error) {
      if (error instanceof Error && error.message === "Session expired") {
        window.location.replace(checkoutLogin(slug, kind === "yearly"));
        return;
      }
      set("failed");
    }
  }
  return (
    <section className="space-y-5">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={() => set(current => current === "loading" ? "ready" : current)} onError={() => set("offline")} />
      {test && <p className="rounded-lg bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">Test checkout · No real charge. Access is limited to this sandbox.</p>}
      <fieldset className="space-y-3" disabled={busy}>
        <legend className="mb-2 font-medium">Choose your access</legend>
        {([
          ["single", "This component", "Keep the source permanently.", single],
          ["yearly", "Yearly access", "All components in the active premium catalog for one year.", yearly]
        ] as const).map(([value, name, detail, price]) => price > 0 && (
          <label key={value} className="flex items-start gap-3 rounded-xl border border-border p-4 cursor-pointer has-checked:border-foreground has-checked:bg-muted/40">
            <input className="mt-1 accent-current" type="radio" name="access" value={value} checked={kind === value} onChange={() => choose(value)}/>
            <span className="flex-1 text-sm font-medium">{name}<span className="mt-1 block font-normal text-muted-foreground">{detail}</span></span>
            <span className="font-mono text-sm">{money(price)}</span>
          </label>
        ))}
      </fieldset>
      <div className="flex items-center justify-between border-t border-dashed border-border pt-5">
        <span>Total today</span><strong className="text-xl tabular-nums">{money(amount)}</strong>
      </div>
      <p className="text-sm text-muted-foreground">Future UI is billed by MendSpire. One payment. No automatic renewal. Public previews are free. Opening or downloading premium source affects eligibility for accidental-purchase refunds.{" "}
        <a href="/refunds" className="underline underline-offset-4">Cancellation and refund policy</a></p>
      <button disabled={busy} onClick={pay} className="w-full rounded-lg bg-foreground py-3 font-medium text-background disabled:opacity-60 cursor-pointer">
        {state === "loading" ? "Loading Razorpay…" : state === "checking" ? "Verifying payment…" : state === "opening" ? "Opening Razorpay…" : state === "pending" ? "Awaiting confirmation" : (test ? "Test payment · " : "Pay ") + money(amount)}
      </button>
      <div role="status" className="text-sm">
        {state === "offline" && "Razorpay couldn’t load. Refresh to try again."}
        {state === "failed" && "Checkout couldn’t start. Refresh to check current prices and access."}
        {state === "closed" && "Checkout closed. If you completed payment, check payments before trying again."}
        {state === "pending" && "Confirmation is pending. Check Billing in a moment. Do not pay again."}
      </div>
    </section>
  );
}
