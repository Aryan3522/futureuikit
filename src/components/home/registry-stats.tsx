"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Stats } from "@/components/ui/stats";
import type { RegistryIndexResponse, RegistryStats } from "@/types";

export function RegistryStatsSection({ initialStats }: { initialStats: RegistryStats }) {
  const [stats, setStats] = useState<RegistryStats>(initialStats);

  useEffect(() => {
    let active = true;

    fetch("/api/registry", { headers: { accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RegistryIndexResponse | null) => {
        if (!active || !data || typeof data.total !== "number") return;
        setStats({
          registryCount: data.total,
          totalLibraryCount: data.totalLibrary,
          premiumCount: data.premiumCount,
          iconsCount: data.iconsCount,
          colorThemesCount: data.colorThemesCount,
          categories: Array.isArray(data.categories) ? data.categories : initialStats.categories,
        });
      })
      .catch(() => {
        // Keep server-resolved initialStats if the client request fails.
      });

    return () => {
      active = false;
    };
  }, [initialStats.categories]);

  return (
    <GlassPanel
      variant="heavy"
      className="w-full rounded-[16px] p-6 sm:p-8 lg:p-10 space-y-8"
    >
      <Stats
        color="indigo"
        variant="divided"
        items={[
          {
            label: "In Registry",
            value: stats.registryCount,
            description: "Free & downloadable via CLI",
          },
          {
            label: "Total in Library",
            value: stats.totalLibraryCount,
            suffix: "+",
            description: `${stats.registryCount} MIT core + ${stats.premiumCount} Pro`,
          },
          {
            label: "Animated Icons",
            value: stats.iconsCount,
            suffix: "+",
            description: "Built into futureuikit/icons",
          },
          {
            label: "Color Themes",
            value: stats.colorThemesCount,
            suffix: "+",
            description: "Across 6 unified visual themes",
          },
        ]}
      />

      {stats.categories.length > 0 && (
        <div className="flex flex-col items-center gap-4 pt-8 border-t border-border/60">
          <div className="inline-flex items-center gap-2 font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-center">
            <span
              className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0"
              aria-hidden="true"
            />
            <span>
              Live from Registry · {stats.registryCount} downloadable across{" "}
              {stats.categories.length} categories
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
            {stats.categories.map(({ category, count }) => (
              <Link
                key={category}
                href={`/components?category=${encodeURIComponent(category)}`}
                className="inline-flex items-center gap-2.5 min-h-11 px-4 rounded-full border border-border/70 bg-background/70 hover:border-primary/50 hover:bg-primary/10 transition-colors font-mono-label text-xs uppercase tracking-wider text-foreground/85"
              >
                <span>{category}</span>
                <span className="text-primary font-semibold tabular-nums">
                  {count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </GlassPanel>
  );
}
