import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-ssr/server";
import { offers, sandbox } from "@/lib/premium/checkout";
import { isPremiumSlug } from "@/lib/site-config";
import { componentsList } from "@/data/component-library-data";
import { Checkout } from "./checkout";

export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({params, searchParams}: {params: Promise<{slug:string}>; searchParams: Promise<{plan?:string}>}) {
  const { slug } = await params;
  const yearlySelected = (await searchParams).plan === "yearly";
  if (!isPremiumSlug(slug)) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const user = configured ? (await (await createClient()).auth.getUser()).data.user : null;

  const prices = configured ? await offers(user?.id ?? null, slug).catch(() => null) : null;
  const title = componentsList.find(item => item.slug === slug)?.title ?? slug;
  const enabled = !!user && sandbox(user.id);
  return (
    <main className="mx-auto max-w-xl px-5 pt-32 pb-24 space-y-6">
      <Link href={"/components/" + slug} className="text-sm text-muted-foreground hover:underline">← Back to preview</Link>
      <div className="space-y-2">
        <p className="font-mono text-xs text-muted-foreground break-all">Checkout / components/ui/{slug}.tsx</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground break-all">{user ? "Access for " + user.email : "Review your order before signing in."}</p>
      </div>
      {prices?.simulated && <div role="status" className="rounded-xl border border-border p-5">
        <h2 className="font-semibold">Test payment verified</h2>
        <p className="text-sm text-muted-foreground">Simulated access is active. Production downloads are unchanged.</p>
      </div>}
      {prices?.owned && <a download href={"/api/premium/" + slug + "?download=1"}
        className="inline-block rounded-lg bg-foreground px-5 py-3 text-background">Download source (.json)</a>}
      {!prices ? <p role="alert">Checkout is unavailable because pricing or account access could not be verified. No payment was started.</p>
        : (prices.single > 0 || prices.yearly > 0)
        ? <Checkout yearlySelected={yearlySelected} enabled={enabled} signedIn={!!user} slug={slug} title={title} single={prices.single} yearly={prices.yearly}/>
        : !prices.owned && !prices.simulated && <p>This component is not available for purchase yet. <Link className="underline" href="/checkout">See available components</Link></p>}
      {enabled && <a className="block underline text-sm" href="/dashboard?section=billing">View test payments and check status</a>}
      {user && <Link href="/dashboard" className="block text-sm underline underline-offset-4">Open my library</Link>}
    </main>
  );
}
