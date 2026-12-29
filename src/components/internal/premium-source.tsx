"use client";

import { SourceActions } from "@/components/checkout/source-actions";

export function PremiumSource({ slug }: { slug: string }) {
  return <SourceActions slug={slug} layout="compact" />;
}
