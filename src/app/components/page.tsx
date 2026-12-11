import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Comps from "@/components/Comps";
import { componentsList } from "@/data/component-library-data";
import { getRegistryStats } from "@/lib/registry-stats";
import { isPremiumSlug, SITE_NAME, SITE_URL } from "@/lib/site-config";

const stats = getRegistryStats();

export const metadata: Metadata = {
  title: `Components (${stats.totalLibraryCount}+)`,
  description: `Browse ${stats.registryCount} free downloadable CLI components and ${stats.totalLibraryCount}+ total React 19 & Tailwind CSS 4 UI blocks, cards, forms, navigation, and ${stats.iconsCount}+ animated icons with ${stats.colorThemesCount}+ color themes.`,
  alternates: {
    canonical: "/components",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/components`,
    siteName: SITE_NAME,
    title: `Components (${stats.totalLibraryCount}+) | ${SITE_NAME}`,
    description: `Explore ${stats.registryCount} free CLI components and ${stats.totalLibraryCount}+ total React 19 & Tailwind CSS 4 components.`,
    images: ["/og-image.png"],
  },
};

function StaticComponentsDirectoryFallback() {
  const sorted = [...componentsList].sort((a, b) =>
    a.title.localeCompare(b.title)
  );

  return (
    <section aria-label="Components Directory" className="w-full space-y-8">
      <div className="space-y-3">
        <h1 className="font-display text-4xl md:text-5xl font-light tracking-tight text-foreground">
          Future UI Components ({stats.totalLibraryCount}+)
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          {stats.registryCount} free MIT components downloadable via{" "}
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-muted">
            npx futureuikit add &lt;slug&gt;
          </code>
          , {stats.iconsCount}+ animated icons, and {stats.colorThemesCount}+ color themes.
        </p>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map((item) => (
          <li key={item.slug} className="border border-border rounded-xl p-4 bg-card">
            <Link
              href={`/components/${item.slug}`}
              className="font-semibold text-foreground hover:text-primary transition-colors"
            >
              {item.title}
            </Link>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {item.description}
            </p>
            <code className="block text-[11px] font-mono text-primary mt-2">
              {item.slug === "icons"
                ? "npm install futureuikit"
                : isPremiumSlug(item.slug)
                  ? "Premium Plan · Pro Component"
                  : `npx futureuikit add ${item.slug}`}
            </code>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaticComponentsDirectoryFallback />}>
      <Comps />
    </Suspense>
  );
}
