"use client";

import React from "react";
import { Accordion } from "@/components/ui/accordion";

export function DocsFaqAccordion({
  registryCount,
  premiumCount,
  iconsCount,
}: {
  registryCount: number;
  premiumCount: number;
  iconsCount: number;
}) {
  return (
    <Accordion
      variant="ghost"
      color="default"
      theme="clean"
      shape="default"
      spacing="6x"
      items={[
        {
          title: "Do I install Future UI as a runtime component library?",
          content: `No. The Future UI CLI copies clean .tsx files straight into your project (components/ui/). Your app has zero runtime dependency on futureuikit unless you also import animated icons from futureuikit/icons.`,
        },
        {
          title: "What is free vs. what is in the Premium plan?",
          content: `All ${registryCount} public registry components and ${iconsCount}+ animated icons are 100% free under the MIT license for personal and commercial projects. The ${premiumCount} flagship Premium modules (AI Chat, Kanban, Workflow Builder, Rich Text Editor, and 3D WebGL scenes) are offered under Future UI Premium plans.`,
        },
        {
          title: "Can I mix multiple Future UI components on the same page?",
          content:
            "Yes. Every interactive component shares the same variant, color (10 named keys defaulting to Black & White), theme (6 presets), shape (4 corner styles), and spacing (5 scale steps) API so your whole app stays visually unified.",
        },
        {
          title: "Does Future UI work with Next.js App Router, React 19, or Vite?",
          content:
            "Yes. Built for Next.js App Router and React 19 with Tailwind CSS 4 and Framer Motion, and the CLI auto-detects Next.js, Vite/React, src/ folders, and TypeScript vs. JavaScript.",
        },
        {
          title: "Can I customize colors beyond the 10 built-in keys?",
          content:
            "Yes. You own the source code, can pass any Tailwind utility classes via className, and components like BasicLoader, GlowyButton, and Highlighter also accept customColor for hex or RGB values.",
        },
        {
          title: "Does the CLI collect telemetry or track my codebase?",
          content:
            "No. There is zero tracking, analytics, or cookie collection in the CLI. It only fetches the JSON payload for the component slugs you request.",
        },
      ]}
    />
  );
}
