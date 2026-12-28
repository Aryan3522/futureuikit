import { checkoutEnabled, live } from "@/lib/premium/mode";
import { SessionSync } from "../session-sync";
import Link from "next/link";
import { notFound } from "next/navigation";
import { checkoutUser } from "@/lib/premium/checkout-user";
import { offers } from "@/lib/premium/checkout";
import { isPremiumSlug } from "@/lib/site-config";
import { componentsList } from "@/data/component-library-data";
import { Checkout } from "./checkout";

export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({params, searchParams}: {params: Promise<{slug:string}>; searchParams: Promise<{plan?:string}>}) {
  const { slug } = await params;
  const yearlySelected = (await searchParams).plan === "yearly";
  if (!isPremiumSlug(slug)) notFound();
  const user = await checkoutUser(slug, yearlySelected);
  if (!user) {
    return <main className="mx-auto max-w-xl px-5 py-32" role="alert">Sign-in verification is unavailable. Please retry shortly. No payment was started.</main>;
  }
  const prices = await offers(user.id, slug).catch(() => null);
  const title = componentsList.find(item => item.slug === slug)?.title ?? slug;
  const enabled = checkoutEnabled(user.id);
  return (
    <main className="mx-auto max-w-xl px-5 pt-32 pb-24 space-y-6">
      <SessionSync account={user.id} />
      <Link href={"/components/" + slug} className="text-sm text-muted-foreground hover:underline">← Back to preview</Link>
      <div className="space-y-2">
        <p className="font-mono text-xs text-muted-foreground break-all">Checkout / components/ui/{slug}.tsx</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground break-all">Access for {user.email}</p>
      </div>
      {prices?.simulated && <div role="status" className="rounded-xl border border-border p-5">
        <h2 className="font-semibold">Test payment verified</h2>
        <p className="text-sm text-muted-foreground">Your test account has download access in this sandbox.</p>
      </div>}
      {prices?.owned && <a download href={"/api/premium/" + slug + "?download=1"}
        className="inline-block rounded-lg bg-foreground px-5 py-3 text-background">Download source (.json)</a>}
      {!prices ? <p role="alert">Checkout is unavailable because pricing or account access could not be verified. No payment was started.</p>
        : (prices.single > 0 || prices.yearly > 0)
        ? <Checkout test={!live()} account={user.id} yearlySelected={yearlySelected} enabled={enabled} slug={slug} title={title} single={prices.single} yearly={prices.yearly}/>
        : !prices.owned && !prices.simulated && <p>This component is not available for purchase yet. <Link className="underline" href="/checkout">See available components</Link></p>}
      {enabled && <a className="block underline text-sm" href="/dashboard?section=billing">View payments and check status</a>}
      {user && <Link href="/dashboard" className="block text-sm underline underline-offset-4">Open my library</Link>}
    </main>
  );
}
