"use client";

/* eslint-disable react-hooks/static-components */
import React from "react";
import { PreviewStyleProvider } from "@/route-components/preview-engine/preview-styles";
import type { PreviewStyles } from "@/route-components/preview-engine/preview-presets";
import { PreviewRegistry } from"@/route-components/PreviewRegistry";
import type { PreviewComponent } from "@/route-components/preview-engine/preview-types";

export interface ComponentRendererProps {
 slug: string;
 preset?: PreviewStyles;
 fallback?: React.ReactNode;
}

export function getRegistryPreview(slug: string): PreviewComponent | null {
  return PreviewRegistry[slug] ?? null;
}

export function ComponentRenderer({ slug, fallback, preset }: ComponentRendererProps) {
 const Preview = getRegistryPreview(slug);

 if (Preview) {
 return <PreviewStyleProvider key={slug} slug={slug} preset={preset}><Preview /></PreviewStyleProvider>;
 }

 return fallback ?? null;
}
