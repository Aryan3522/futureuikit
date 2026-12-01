import { MetadataRoute } from "next";
import { registryMeta } from "@/data/registryMeta";
import { compsCategory } from "@/route-components/componentsCategoryData";
import { SITE_URL } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const componentSlugs = new Set(Object.keys(registryMeta));

  const publicComponents: MetadataRoute.Sitemap = [
    ...Array.from(componentSlugs).sort(),
    "icons",
  ].map((slug) => ({
    url: `${SITE_URL}/components/${encodeURIComponent(slug)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const categoryPages: MetadataRoute.Sitemap = compsCategory
    .filter((cat) => !componentSlugs.has(cat.slug))
    .map((cat) => ({
      url: `${SITE_URL}/components/${encodeURIComponent(cat.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/components`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/docs`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/graph`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...categoryPages,
    ...publicComponents,
  ];
}
