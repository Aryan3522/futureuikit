import pkg from "../../package.json";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://futureuikit.vercel.app"
).replace(/\/+$/, "");

export const BILLING_EMAIL = "mendspire.support@gmail.com";
export const MENDSPIRE_URL = "https://mendspire.vercel.app/";
export const SITE_NAME = "Future UI";
export const PACKAGE_NAME = pkg.name;
export const PACKAGE_VERSION = pkg.version;

export const PUBLISHED_DATE = "2026-05-03";
export const UPDATED_DATE = "2026-12-17";

export const GITHUB_URL = "https://github.com/Aryan3522/futureuikit";
export const NPM_URL = "https://www.npmjs.com/package/futureuikit";
export const LICENSE_URL =
  "https://github.com/Aryan3522/futureuikit/blob/main/LICENSE";
export const LINKEDIN_URL = "https://www.linkedin.com/in/aryan-hooda-code/";
export const DISCORD_URL = "https://discord.gg/ExeYKeQNNn";

export const REACT_DOCS_URL = "https://react.dev";
export const NEXTJS_DOCS_URL = "https://nextjs.org/docs";
export const TAILWIND_DOCS_URL = "https://tailwindcss.com/docs";
export const MOTION_DOCS_URL = "https://motion.dev";
export const RADIX_DOCS_URL = "https://www.radix-ui.com/primitives";
export const THREEJS_DOCS_URL = "https://threejs.org/docs/";

/**
 * Keep in parity with PREMIUM_SLUGS in bin/sync.mjs.
 * These flagship components belong to Future UI's monthly/yearly Premium plans
 * and are intentionally excluded from the free public CLI/API registry.
 */
export const PREMIUM_SLUGS: ReadonlySet<string> = new Set([
  "ai-chat",
  "automotive-carousel",
  "bmw-m4",
  "browser-window",
  "calculator",
  "cinematic-error",
  "command-palette",
  "dynamic-form",
  "filter-builder",
  "form-builder",
  "icon-cloud",
  "kanban",
  "noir-hero-3d",
  "otp-verification",
  "particles",
  "project-deck",
  "puzzle-video",
  "rich-text-editor",
  "scifi-helmet",
  "terminal",
  "workflow-builder",
]);

export function isPremiumSlug(slug: string): boolean {
  return PREMIUM_SLUGS.has(slug);
}
