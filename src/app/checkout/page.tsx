import { SessionSync } from "./session-sync";
import { checkoutUser } from "@/lib/premium/checkout-user";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isPremiumSlug } from "@/lib/site-config";
import { premiumAdmin } from "@/lib/premium/has-access";
import { checkoutEnabled } from "@/lib/premium/mode";

export const dynamic = "force-dynamic";
export const metadata = {title:"Checkout", robots:{index:false}};

async function availableProducts() {
  const { data, error } = await premiumAdmin().from("premium_components")
    .select("slug,title,component_prices!inner(amount,currency)")
    .eq("active", true).eq("component_prices.currency", "INR").order("title");
  if (error) throw error;
  return data.filter(item => isPremiumSlug(item.slug));
}

export default async function CheckoutIndex({ searchParams }: {
  searchParams: Promise<{slug?: string; component?: string; plan?: string}>
}) {
  const query = await searchParams;
  const slug = query.slug ?? query.component;
  if (slug && isPremiumSlug(slug)) redirect("/checkout/" + slug + (query.plan === "yearly" ? "?plan=yearly" : ""));
  const user = await checkoutUser();
  if (!user) {
    return <main className="mx-auto max-w-xl px-5 py-32" role="alert">Sign-in verification is unavailable. Please retry shortly.</main>;
  }
  const enabled = checkoutEnabled(user.id);
  const items = enabled ? await availableProducts().catch(() => null) : null;
  return <main className="mx-auto max-w-xl space-y-6 px-5 pb-24 pt-32">
    <SessionSync account={user.id} />
    <h1 className="font-display text-3xl font-semibold tracking-tight">Checkout</h1>
    {enabled && <p className="text-muted-foreground">Choose a component to compare permanent access with a yearly pass.</p>}
    {!enabled ? <p>New purchases are currently unavailable. <Link className="underline" href="/dashboard">Open my library</Link></p> :
      !items ? <p role="alert">Pricing could not be loaded. Please refresh.</p> :
      !items.length ? <p>No components are currently available.</p> :
      <ul className="divide-y divide-border border-y border-border">
        {items.map(item => <li key={item.slug}>
          <Link href={"/checkout/" + item.slug} className="flex items-center justify-between gap-4 py-5 hover:underline">
            <span className="font-medium">{item.title}</span>
            <span className="font-mono text-sm">₹{Number(item.component_prices[0].amount).toLocaleString("en-IN")} →</span>
          </Link>
        </li>)}
      </ul>}
    <Link className="text-sm underline" href="/components">Browse components</Link>
  </main>;
}
