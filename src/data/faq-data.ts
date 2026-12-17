import type { RegistryStats } from "@/types";

export interface FaqEntry {
  question: string;
  answer: string;
}

/**
 * Single source of truth for homepage FAQs (rendered UI + FAQPage JSON-LD).
 */
export function getFaqItems(stats: RegistryStats): FaqEntry[] {
  return [
    {
      question: "What exactly is Future UI?",
      answer:
        "A ready-to-use component and page library for Next.js and React 19. Instead of locking you into a rigid package, the CLI copies clean source files straight into your project — so building modern interfaces feels as easy as cutting a cake.",
    },
    {
      question: "Can I really build a whole website with it?",
      answer: `Yes. Beyond ${stats.registryCount} free registry primitives and complete page sections (navbars, pricing, bento grids, stats, testimonials, FAQs, CTAs, sidebars), it ships ${stats.iconsCount}+ animated icons and ${stats.colorThemesCount}+ built-in color themes on every UI component so everything matches any website or software.`,
    },
    {
      question: "How do I install a component?",
      answer:
        "Run `npx futureuikit init` once to set up the theme, then run the single command shown on any component page (`npx futureuikit add <slug>`). Dependencies are detected and installed automatically.",
    },
    {
      question: "Will it slow my site down?",
      answer:
        "No — you only ever ship the components you actually add. There is no runtime library; the source lives in your repo and is tree-shaken and bundled by your own build.",
    },
    {
      question: "Is it free, and what are the Premium plans?",
      answer: `All ${stats.registryCount} registry components and ${stats.iconsCount}+ animated icons are 100% free and MIT licensed for personal and commercial use. Affordable monthly and yearly Premium plans unlock ${stats.premiumCount} flagship paid components — including 3D scenes, workflow builders, and AI chat interfaces.`,
    },
    {
      question: "How do the 10 color palettes and 6 visual themes work?",
      answer: `Every Future UI component shares one uniform prop API: 10 color palettes (default, blue, emerald, rose, amber, violet, indigo, sky, slate, orange), 6 visual themes (default, modern, clean, futuristic, brutal, halftone), 4 shape variants, and 5 spacing scales across light and dark modes.`,
    },
    {
      question: "Does Future UI support React 19, Next.js 16, and Tailwind CSS 4?",
      answer:
        "Yes. Every component is written in TypeScript for React 19 and Next.js App Router, styled with Tailwind CSS 4 design tokens, animated with Framer Motion, and built on accessible Radix UI primitives (requiring Node.js >= 18.18.0).",
    },
    {
      question: "How does Future UI compare to traditional npm UI libraries?",
      answer: `Unlike traditional npm packages that ship 15–90+ kB of locked runtime wrappers, Future UI adds 0 kB of library runtime overhead. Its CLI copies editable source files directly into src/components/ui while automatically resolving peer dependencies.`,
    },
  ];
}
