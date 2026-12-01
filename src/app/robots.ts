import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://futureuikit.vercel.app";

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/registry.json", "/api/registry"],
      disallow: "/api/",
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
