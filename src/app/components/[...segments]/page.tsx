import React from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import ComponentsCategoryPage from "@/route-components/CompsCategory";
import ComponentDetail from "@/route-components/ComponentDetail";
import { componentsList } from "@/data/component-library-data";
import { compsCategory } from "@/route-components/componentsCategoryData";
import { registry } from "@/data/registryData";
import { registryMeta } from "@/data/registryMeta";
import { GITHUB_URL, isPremiumSlug, PACKAGE_VERSION, SITE_NAME, SITE_URL } from "@/lib/site-config";
import { extractComponentPropsSpec } from "@/lib/component-props";
import { purchasesEnabled } from "@/lib/premium/mode";
import { hasPremiumAccess, premiumAdmin } from "@/lib/premium/has-access";
import { createClient } from "@/lib/supabase-ssr/server";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{
    segments: string[];
  }>;
}

function findComponentBySlug(slug: string) {
  return componentsList.find((item) => item.slug === slug);
}

function findComponentBySlugInsensitive(slug: string) {
  const key = slug.toLowerCase().replace(/-/g, "");
  return componentsList.find((item) => item.slug.toLowerCase().replace(/-/g, "") === key);
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const segments = params?.segments ?? [];

  if (segments.length === 1) {
    const slug = segments[0];
    const component = findComponentBySlug(slug);

    if (component) {
      const title = `${component.title} — Animated React 19 & Tailwind 4 Component`;
      const description = component.description;
      const canonicalPath = `/components/${component.slug}`;
      const fullUrl = `${SITE_URL}${canonicalPath}`;

      return {
        title,
        description,
        alternates: {
          canonical: canonicalPath,
        },
        openGraph: {
          type: "article",
          url: fullUrl,
          siteName: SITE_NAME,
          title: `${title} | ${SITE_NAME}`,
          description,
          images: [
            {
              url: "/og-image.png",
              width: 1200,
              height: 630,
              alt: `${component.title} — ${SITE_NAME}`,
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: `${title} | ${SITE_NAME}`,
          description,
          images: ["/og-image.png"],
        },
      };
    }

    const category = compsCategory.find((item) => item.slug === slug);
    if (category) {
      const title = `${category.label} Components`;
      const description = `Explore ${category.label.toLowerCase()} components built for React 19, Next.js, and Tailwind CSS 4 with Framer Motion and 10+ color themes.`;
      const canonicalPath = `/components/${category.slug}`;

      return {
        title,
        description,
        alternates: {
          canonical: canonicalPath,
        },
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
  }

  if (segments.length === 3) {
    const [, slug] = segments;
    const component = findComponentBySlug(slug);
    if (component) {
      return {
        title: `${component.title} — Animated React 19 & Tailwind 4 Component`,
        description: component.description,
        alternates: {
          canonical: `/components/${component.slug}`,
        },
      };
    }
  }

  return {};
}

export default async function Page(props: PageProps) {
  const params = await props.params;
  const segments = params?.segments ?? [];

  if (segments.length === 1) {
    const slug = segments[0];
    const component = findComponentBySlug(slug);

    if (!component) {
      const ciMatch = findComponentBySlugInsensitive(slug);
      if (ciMatch && ciMatch.slug !== slug) {
        permanentRedirect(`/components/${ciMatch.slug}`);
      }
    }

    if (component) {
      const hasRegistryEntry = Object.prototype.hasOwnProperty.call(
        registry,
        component.slug
      );
      const registryEntry = hasRegistryEntry ? registry[component.slug] : undefined;
      const metaEntry = Object.prototype.hasOwnProperty.call(
        registryMeta,
        component.slug
      )
        ? registryMeta[component.slug]
        : undefined;

      const componentIsPremium = isPremiumSlug(component.slug);
      const initialSourceCode = componentIsPremium
        ? ""
        : registryEntry?.files?.[0]?.content?.trim() || "";
      const dependencies = metaEntry?.dependencies || registryEntry?.dependencies || [];
      const targetPath = metaEntry?.files?.[0]?.targetPath || registryEntry?.files?.[0]?.targetPath;
      const propsSpec = componentIsPremium ? undefined : extractComponentPropsSpec(component.slug, initialSourceCode, targetPath);

      // Server-verified entitlement check + public catalog pricing for Pro pages.
      // Never serializes private source code or account data in SSR HTML.
      let hasOwnedAccess = false;
      let paused = !purchasesEnabled("");
      let premiumPricing:
        | {
            singleInr: number;
            singleUsd: number;
            yearlyInr: number;
            yearlyUsd: number;
          }
        | undefined;
      if (componentIsPremium) {
        try {
          const supabase = await createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            paused = !purchasesEnabled(user.id);
            hasOwnedAccess = await hasPremiumAccess(user.id, component.slug);
          }
        } catch {
          hasOwnedAccess = false;
        }
        try {
          const admin = premiumAdmin();
          const [compRes, yearRes] = await Promise.all([
            admin
              .from("component_prices")
              .select("currency,amount,premium_components!inner(active)")
              .eq("slug", component.slug)
              .in("currency", ["INR", "USD"])
              .eq("premium_components.active", true),
            admin
              .from("plan_prices")
              .select("currency,amount,plans!inner(active,kind)")
              .eq("plan_id", "yearly")
              .in("currency", ["INR", "USD"])
              .eq("plans.active", true)
              .eq("plans.kind", "yearly"),
          ]);
          const toMinor = (v?: number | string | null) =>
            v != null ? Math.round(Number(v) * 100) : 0;
          const compInr = compRes.data?.find((r) => r.currency === "INR");
          const compUsd = compRes.data?.find((r) => r.currency === "USD");
          const yearInr = yearRes.data?.find((r) => r.currency === "INR");
          const yearUsd = yearRes.data?.find((r) => r.currency === "USD");
          if (compInr || yearInr) {
            premiumPricing = {
              singleInr: toMinor(compInr?.amount),
              singleUsd: toMinor(compUsd?.amount),
              yearlyInr: toMinor(yearInr?.amount),
              yearlyUsd: toMinor(yearUsd?.amount),
            };
          }
        } catch {
          premiumPricing = undefined;
        }
      }

      const componentJsonLd = {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: component.title,
        description: component.description,
        url: `${SITE_URL}/components/${component.slug}`,
        codeRepository: GITHUB_URL,
        programmingLanguage: ["TypeScript", "TSX", "React"],
        runtimePlatform: "Next.js / React 19",
        version: PACKAGE_VERSION,
        license: "https://opensource.org/licenses/MIT",
        isPartOf: {
          "@type": "SoftwareApplication",
          name: SITE_NAME,
          url: SITE_URL,
        },
      };

      return (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(componentJsonLd) }}
          />
          <ComponentDetail
            key={JSON.stringify([component.slug, hasOwnedAccess])}
            slug={component.slug}
            type={component.type.toLowerCase()}
            id={String(component.id)}
            initialSourceCode={initialSourceCode}
            dependencies={dependencies}
            targetPath={targetPath}
            propsSpec={propsSpec}
            isPremium={componentIsPremium}
            hasOwnedAccess={hasOwnedAccess}
            purchasesPaused={paused}
            premiumPricing={premiumPricing}
          />
        </>
      );
    }

    const category = compsCategory.find((item) => item.slug === slug);
    if (category) {
      return <ComponentsCategoryPage category={slug} />;
    }

    return notFound();
  }

  // Redirect legacy /components/<type>/<slug>/<id> URLs to canonical /components/<slug>
  if (segments.length === 3) {
    const [type, slug, id] = segments;
    const exactMatch = componentsList.find(
      (item) =>
        item.slug === slug &&
        item.id === Number(id) &&
        item.type.toLowerCase() === type.toLowerCase()
    );
    const fallbackMatch = exactMatch || findComponentBySlug(slug);

    if (fallbackMatch) {
      permanentRedirect(`/components/${fallbackMatch.slug}`);
    }
  }

  return notFound();
}
