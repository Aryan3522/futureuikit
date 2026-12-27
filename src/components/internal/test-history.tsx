"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { TestOrder } from "@/lib/premium/test-orders";

function RefreshOrder({id}: {id:string}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function check() {
    setMessage("Checking…");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({action:"refresh", id})
      });
      if (!res.ok) throw Error();
      const {status} = await res.json();
      setMessage(status === "processing" ? "Payment processing. Do not pay again." : status === "pending" ? "No captured payment yet." : "Updated");
      router.refresh();
    } catch { setMessage("Couldn’t verify. Try again shortly."); }
  }
  return <div className="mt-1 flex flex-wrap gap-2 text-xs">
    <button type="button" disabled={message === "Checking…"} onClick={check} className="underline underline-offset-4">Check Razorpay</button>
    <span role="status">{message}</span>
  </div>;
}

export function TestHistory({orders, isTest}: {isTest?:boolean; orders:TestOrder[] | null}) {
  return <section className="rounded-xl border border-border p-5 sm:p-7">
    <h2 className="text-lg font-semibold">{isTest ? "Test payments" : "Payments"}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{isTest ? "Test access applies only to this sandbox." : "Yearly passes do not renew automatically."}</p>
    {!orders ? <p role="alert">History unavailable. Refresh before retrying a payment.</p>
      : !orders.length ? <p className="pt-5 text-sm">No orders yet.</p>
      : <ul className="mt-4 divide-y divide-border">
        {orders.map(order => <li key={order.id} className="flex flex-wrap justify-between gap-3 py-4 text-sm">
          <div>
            <p className="font-medium">{order.slug ?? "Yearly all-access"}</p>
            <p className="text-xs text-muted-foreground">{order.created_at.slice(0,10)} · {order.id.slice(0,8)}</p>
            {["pending","paid"].includes(order.status) && <RefreshOrder id={order.id}/>}
          </div>
          <div className="text-right">
            <p className="font-mono">{(order.amount/100).toLocaleString("en-IN",{currency:"INR",style:"currency"})}</p>
            <p className="capitalize">{order.status}</p>
          </div>
        </li>)}
      </ul>}
  </section>;
}
