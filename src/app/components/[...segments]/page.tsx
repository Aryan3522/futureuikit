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
import { live } from "@/lib/premium/mode";
import { hasPremiumAccess } from "@/lib/premium/has-access";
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

      // Server-verified entitlement check for Pro owners.
      // Never serializes private source code in SSR HTML — source is only fetched
      // on-demand through the authenticated /api/premium/[slug] route.
      let hasOwnedAccess = false;
      if (componentIsPremium) {
        try {
          const supabase = await createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            hasOwnedAccess = await hasPremiumAccess(user.id, component.slug);
          }
        } catch {
          hasOwnedAccess = false;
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
            purchasesPaused={process.env.VERCEL_ENV === "production" && !live()}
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
