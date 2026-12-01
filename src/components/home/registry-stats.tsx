"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
    <div className="space-y-12">
      <Stats
        color="violet"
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
            description: "Free core + Premium components",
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
            description: "Ready for any brand palette",
          },
        ]}
      />

      {stats.categories.length > 0 && (
        <div className="flex flex-col items-center gap-4 pt-4">
          <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-center">
            Live from Registry · {stats.registryCount} downloadable across {stats.categories.length} categories
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl">
            {stats.categories.map(({ category, count }) => (
              <Link
                key={category}
                href="/components"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-foreground/5 hover:border-primary/40 hover:bg-primary/10 transition-colors font-mono-label text-[11px] uppercase tracking-wider text-foreground/80"
              >
                <span>{category}</span>
                <span className="text-primary font-semibold tabular-nums">{count}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
