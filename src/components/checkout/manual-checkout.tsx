"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Check, ChevronDown, Code2, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestOrder } from "@/app/dashboard/orders/actions";
import type { DisplayCurrency, PurchaseKind } from "./plan-selector";
import { formatINR, formatUSD } from "./format";

function SubmitRequest() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="solid"
      color="default"
      disabled={pending}
      className="h-13 w-full gap-3 rounded-xl text-[15px] font-medium shadow-sm"
    >
      <span>{pending ? "Preparing payment…" : "Continue to UPI payment"}</span>
      {!pending && <ArrowRight className="w-4 h-4" />}
    </Button>
  );
}

export function ManualCheckout({
  description, details, owned, pendingOrder,
  account,
  email,
  slug,
  title,
  single,
  singleUsd = 0,
  yearly,
  yearlyUsd = 0,
  premiumCount,
  yearlySelected,
}: {
  description: string;
  details: string[];
  owned: boolean;
  pendingOrder: boolean;
  account: string;
  email: string;
  slug: string;
  title: string;
  single: number;
  singleUsd?: number;
  yearly: number;
  yearlyUsd?: number;
  premiumCount: number;
  yearlySelected: boolean;
}) {
  const [selected, select] = useState<PurchaseKind>(
    yearly && (yearlySelected || !single) ? "yearly" : "single"
  );
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>("INR");
  const inrAmount = selected === "single" ? single : yearly;
  const usdAmount = selected === "single" ? singleUsd : yearlyUsd;
  const hasUsd = singleUsd > 0 || yearlyUsd > 0;
  const usd = displayCurrency === "USD";
  const amount = usd ? usdAmount : inrAmount;

  const Icon = slug === "ai-chat" ? MessageSquareText : Code2;
  const choices = [
    { kind: "single", name: "This component", note: "Permanent license · One source delivery", price: single, usd: singleUsd },
    { kind: "yearly", name: "Yearly access", note: `All ${premiumCount} premium components · 12 months`, price: yearly, usd: yearlyUsd },
  ] as const;

  return (
    <form action={requestOrder} onSubmit={event => { if (usd) event.preventDefault(); }} className="grid items-start gap-9 lg:grid-cols-[1fr_0.92fr] lg:gap-16 xl:gap-24">
      <input type="hidden" name="account" value={account} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="kind" value={selected} />
      <input type="hidden" name="currency" value={displayCurrency} />
      <input type="hidden" name="amount" value={amount} />

      <section className="min-w-0 lg:py-3">
        <div className="mb-5 flex items-center gap-3">
          <span className="relative isolate grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-800 text-white shadow-lg shadow-indigo-500/15 ring-1 ring-inset ring-white/25">
            <Icon aria-hidden="true" className="size-6" strokeWidth={1.6} />
          </span>
          <span className="text-sm font-medium text-muted-foreground">Premium component</span>
        </div>
        <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.045em] text-balance">{title}</h1>
        <details className="group mt-4 text-sm text-muted-foreground">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 hover:text-foreground [&::-webkit-details-marker]:hidden">
            Component details <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 space-y-3 leading-6">
            <p>{description}</p>
            {!!details.length && <ul className="list-disc space-y-1 pl-5">{details.map((detail,i) => <li key={i}>{detail}</li>)}</ul>}
          </div>
        </details>
        {owned && <p className="mt-4 text-sm">You own this component. <Link className="underline underline-offset-4" href="/dashboard">Open library</Link></p>}
        {pendingOrder && <p role="status" className="mt-4 rounded-xl bg-amber-500/10 p-4 text-sm">
          Resolve your earlier checkout in <Link className="underline" href="/dashboard?section=billing">Billing</Link> before paying again.
        </p>}

        <fieldset className="mt-8 min-w-0 space-y-3 lg:mt-10">
          <legend className="mb-3 flex w-full items-center justify-between gap-3">
            <span className="text-sm font-semibold">Choose your license</span>
            {hasUsd && <span className="inline-flex rounded-lg bg-muted p-1">
              {(["INR", "USD"] as const).map(code => (
                <button key={code} type="button" aria-pressed={displayCurrency === code}
                  onClick={() => setDisplayCurrency(code)}
                  className="cursor-pointer rounded-md px-3 py-1 text-xs font-medium text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm">
                  {code}
                </button>
              ))}
            </span>}
          </legend>
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4">
            {choices.filter(option => option.price > 0).map(option => {
              const active = selected === option.kind;
              return (
                <label key={option.kind} className={`flex min-w-0 cursor-pointer flex-col rounded-2xl border p-5 transition-[background-color,border-color,box-shadow] duration-200 only:col-span-full has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-indigo-500 motion-reduce:transition-none ${
                  active
                    ? "border-indigo-500/70 bg-indigo-500/5 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/20 dark:bg-indigo-400/10"
                    : "border-border bg-card/60 hover:border-muted-foreground/50 hover:bg-muted/40"
                }`}>
                  <input className="sr-only" type="radio" name="license" value={option.kind}
                    checked={active} onChange={() => select(option.kind)} />
                  <span className="flex items-center justify-between gap-2 text-[15px] font-semibold tracking-tight">
                    {option.name}
                    <span aria-hidden="true" className={active
                      ? "grid size-5 shrink-0 place-items-center rounded-full bg-indigo-600 text-white"
                      : "size-5 shrink-0 rounded-full border border-muted-foreground/50"}>
                      {active && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                  </span>
                  <span className="mt-5 text-3xl font-semibold tracking-tight tabular-nums">
                    {usd ? (option.usd ? formatUSD(option.usd) : "—") : formatINR(option.price)}
                  </span>
                  <span className="mt-3 text-[13px] leading-5 text-muted-foreground">{option.note}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">One payment. No automatic renewal.</p>
      </section>

      <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-[0_16px_60px_-28px_rgba(30,35,75,0.2)] sm:p-9">
        <h2 className="text-xl font-semibold tracking-tight">Payment details</h2>
        <p className="mt-1.5 break-all text-sm text-muted-foreground">Access for <span className="text-foreground">{email}</span></p>
        {usd ? (
          <p role="status" className="mt-7 rounded-xl border border-border bg-muted/40 p-4 text-sm leading-6">
            USD payments are unavailable. UPI accepts INR only. No order has been placed.
          </p>
        ) : <>
        <fieldset className="mt-7 grid gap-5 text-sm font-medium">
          <legend className="sr-only">Paying account</legend>
            <label>Your UPI ID
              <input name="payer" required maxLength={165} autoCapitalize="none" spellCheck={false}
                pattern="[a-zA-Z0-9._\-]{2,100}@[a-zA-Z0-9.\-]{2,64}" placeholder="yourname@bank"
                className="mt-2 block h-12 w-full rounded-xl border border-border bg-background px-4 text-base font-normal text-foreground outline-none transition-shadow placeholder:text-muted-foreground/70 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 sm:text-sm" />
            </label>
            <label>Bank name
              <input name="bank" required minLength={2} maxLength={80} placeholder="e.g. HDFC Bank"
                className="mt-2 block h-12 w-full rounded-xl border border-border bg-background px-4 text-base font-normal text-foreground outline-none transition-shadow placeholder:text-muted-foreground/70 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 sm:text-sm" />
            </label>
        </fieldset>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Use the bank linked to your UPI ID so we can match your payment.</p>
        </>}
        <div aria-live="polite" className="my-6 flex items-center justify-between gap-3 border-t border-border pt-6">
          <div>
            <p className="text-sm font-semibold">{usd ? "Price in USD" : "Total due in INR"}</p>
            <p className="mt-1 text-xs text-muted-foreground">{selected === "single" ? "Individual license" : "Yearly access"}</p>
          </div>
          <span className="text-3xl font-semibold tracking-tight tabular-nums">{usd ? (amount ? formatUSD(amount) : "Unavailable") : formatINR(amount)}</span>
        </div>
        {usd ? (
          <button type="button" className="h-12 w-full rounded-xl border border-border text-sm font-medium hover:bg-muted" onClick={() => setDisplayCurrency("INR")}>
            Switch to INR for UPI
          </button>
        ) : <>
        <SubmitRequest />
        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">Scan the QR code, then request verification. After approval, your receipt will be emailed and available in My orders.</p>
        </>}
        <div className="mt-5 flex justify-center gap-5 text-xs text-muted-foreground">
          <Link href="/terms" className="hover:text-foreground hover:underline">Terms</Link>
          <Link href="/refunds" className="hover:text-foreground hover:underline">Refund policy</Link>
        </div>
      </section>
    </form>
  );
}
