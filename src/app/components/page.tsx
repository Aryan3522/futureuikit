import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Comps from "@/components/Comps";
import { componentsList } from "@/data/component-library-data";
import { getRegistryStats } from "@/lib/registry-stats";
import { isPremiumSlug, SITE_NAME, SITE_URL } from "@/lib/site-config";

const stats = getRegistryStats();

const TAB_METADATA: Record<
  string,
  { title: string; description: string }
> = {
  "getting-started": {
    title: "Getting Started Guide",
    description: `Get started with Future UI: install ${stats.registryCount} free React 19 & Tailwind CSS 4 components via CLI with 0 kB runtime overhead.`,
  },
  installation: {
    title: "CLI Installation Guide",
    description: `Install Future UI components with npx futureuikit init and add source-owned React 19 & Next.js UI primitives in seconds.`,
  },
  philosophy: {
    title: "Architecture & Philosophy",
    description: `Learn how Future UI pairs source-owned CLI distribution with React 19, Tailwind CSS 4, Framer Motion, and Radix UI primitives.`,
  },
  theming: {
    title: "Theme & Variant System",
    description: `Customize all ${stats.totalLibraryCount}+ Future UI components consistently across 6 visual themes, 4 shapes, and 5 spacing scales.`,
  },
  typography: {
    title: "Typography & Type Scale",
    description: `Explore Future UI typography tokens, Geist Sans & JetBrains Mono pairings, and responsive display scales for Next.js apps.`,
  },
  colors: {
    title: "10-Color Palette System",
    description: `Preview all ${stats.colorThemesCount} universal light and dark mode color palettes shared across every Future UI component.`,
  },
};

interface ComponentsPageProps {
  searchParams: Promise<{
    tab?: string;
    category?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: ComponentsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const tab = params?.tab?.trim();
  const categoryParam = params?.category?.trim();

  if (categoryParam) {
    const matched = componentsList.filter(
      (item) => item.type.trim().toLowerCase() === categoryParam.toLowerCase()
    );
    const categoryLabel = matched[0]?.type ?? categoryParam;
    const categoryCount = matched.length || stats.registryCount;
    const title = `${categoryLabel} Components (${categoryCount})`;
    const description = `Browse ${categoryCount} ${categoryLabel} components for React 19, Next.js, and Tailwind CSS 4 with ${stats.colorThemesCount} color themes and CLI install.`;
    const query = new URLSearchParams();
    if (tab) query.set("tab", tab);
    query.set("category", categoryParam);
    const canonicalPath = `/components?${query.toString()}`;

    return {
      title,
      description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        type: "website",
        url: `${SITE_URL}${canonicalPath}`,
        siteName: SITE_NAME,
        title: `${title} | ${SITE_NAME}`,
        description,
        images: ["/og-image.png"],
      },
    };
  }

  if (tab && tab in TAB_METADATA) {
    const entry = TAB_METADATA[tab];
    const canonicalPath = `/components?tab=${encodeURIComponent(tab)}`;
    return {
      title: entry.title,
      description: entry.description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        type: "website",
        url: `${SITE_URL}${canonicalPath}`,
        siteName: SITE_NAME,
        title: `${entry.title} | ${SITE_NAME}`,
        description: entry.description,
        images: ["/og-image.png"],
      },
    };
  }

  if (tab === "components") {
    const title = `Component Catalog (${stats.totalLibraryCount}+)`;
    const description = `Explore the full Future UI catalog of ${stats.totalLibraryCount}+ React 19 components, ${stats.registryCount} free MIT CLI primitives, and ${stats.iconsCount}+ icons.`;
    const canonicalPath = "/components?tab=components";
    return {
      title,
      description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        type: "website",
        url: `${SITE_URL}${canonicalPath}`,
        siteName: SITE_NAME,
        title: `${title} | ${SITE_NAME}`,
        description,
        images: ["/og-image.png"],
      },
    };
  }

  const title = `Components (${stats.totalLibraryCount}+)`;
  const description = `Browse ${stats.registryCount} free CLI components and ${stats.totalLibraryCount}+ React 19 & Tailwind CSS 4 UI blocks, ${stats.iconsCount}+ icons, and ${stats.colorThemesCount} themes.`;

  return {
    title,
    description,
    alternates: {
      canonical: "/components",
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/components`,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: ["/og-image.png"],
    },
  };
}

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
