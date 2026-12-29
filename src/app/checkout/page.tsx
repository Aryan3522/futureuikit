import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { checkoutUser } from "@/lib/premium/checkout-user";
import { premiumAdmin } from "@/lib/premium/has-access";
import { checkoutEnabled } from "@/lib/premium/mode";
import { isPremiumSlug } from "@/lib/site-config";
import { componentsList } from "@/data/component-library-data";
import { SessionSync } from "./session-sync";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout", robots: { index: false } };

async function availableProducts() {
  const { data, error } = await premiumAdmin()
    .from("premium_components")
    .select("slug,title,component_prices!inner(amount,currency)")
    .eq("active", true)
    .eq("component_prices.currency", "INR")
    .order("title");
  if (error) throw error;
  return data.filter((item) => isPremiumSlug(item.slug));
}

export default async function CheckoutIndex({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; component?: string; plan?: string }>;
}) {
  const query = await searchParams;
  const slug = query.slug ?? query.component;
  if (slug && isPremiumSlug(slug)) {
    redirect("/checkout/" + slug + (query.plan === "yearly" ? "?plan=yearly" : ""));
  }

  const user = await checkoutUser();
  if (!user) {
    return (
      <main
        className="flex min-h-[calc(100dvh-var(--chrome-height))] w-full items-center justify-center px-5 py-16"
        role="alert"
      >
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center space-y-2">
          <h1 className="font-display text-xl font-semibold tracking-tight">
            Sign-in verification unavailable
          </h1>
          <p className="text-sm text-muted-foreground">
            Please retry shortly. No payment was started.
          </p>
        </div>
      </main>
    );
  }

  const enabled = checkoutEnabled(user.id);
  const items = enabled ? await availableProducts().catch(() => null) : null;

  return (
    <main className="min-h-[calc(100dvh-var(--chrome-height))] w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SessionSync account={user.id} />

      <div className="mx-auto w-full max-w-[1040px] space-y-10">
        <header className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Future UI · Premium Checkout</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-[1.12]">
            Choose a component
          </h1>
          {enabled ? (
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Select any flagship component to compare permanent individual access with a one-time yearly premium pass.
            </p>
          ) : (
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              New purchases are currently paused. Existing owners retain full access to download their components.
            </p>
          )}
        </header>

        {!enabled ? (
          <div className="rounded-2xl border border-border bg-card p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
                <Lock className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Checkout temporarily unavailable
                </h2>
                <p className="text-sm text-muted-foreground">
                  You can still access components you already own from your library.
                </p>
              </div>
            </div>
            <Button asChild variant="solid" size="md" className="rounded-xl shrink-0">
              <Link href="/dashboard">Open my library</Link>
            </Button>
          </div>
        ) : !items ? (
          <div role="alert" className="rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
            Pricing could not be loaded right now. Please refresh the page.
          </div>
        ) : !items.length ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
            No components are currently available for checkout.
          </div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
            {items.map((item) => {
              const meta = componentsList.find((c) => c.slug === item.slug);
              const price = Number(item.component_prices[0].amount);
              return (
                <li key={item.slug} className="min-w-0">
                  <Link
                    href={`/checkout/${item.slug}`}
                    className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-border/80 bg-card p-5 transition-colors duration-200 hover:border-foreground/40 hover:bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          color="default"
                          spacing="2x"
                          className="font-mono-label text-[10px] text-muted-foreground"
                        >
                          {meta?.type ?? "Premium"}
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground shrink-0" />
                      </div>
                      <h2 className="font-display text-lg font-semibold tracking-tight text-foreground truncate">
                        {item.title}
                      </h2>
                      <p className="font-mono text-[11px] text-muted-foreground truncate">
                        components/ui/{item.slug}.tsx
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between gap-3 pt-4 border-t border-border/60">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        Permanent access
                      </span>
                      <span className="font-display text-lg font-semibold tabular-nums text-foreground">
                        ₹{price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
          <Link href="/components" className="hover:text-foreground underline underline-offset-4 transition-colors">
            Browse all components
          </Link>
          <Link href="/dashboard" className="hover:text-foreground underline underline-offset-4 transition-colors">
            Open my library
          </Link>
          <Link href="/refunds" className="hover:text-foreground underline underline-offset-4 transition-colors">
            Cancellation &amp; refund policy
          </Link>
        </div>
      </div>
    </main>
  );
}
