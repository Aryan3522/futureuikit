"use client";

import { useState } from "react";
import { ComponentRenderer } from "@/registry/ComponentRenderer";
import { PreviewModeProvider } from "@/route-components/preview-engine/preview-context";
import { exampleStyles, getProfile, type Axis } from "@/route-components/preview-engine/preview-presets";
import { isPremiumSlug } from "@/lib/site-config";
import { ProDemoPresetProvider, type DemoPreset } from "./pro-demos/demo-shell";

const simpleDemos = new Set(["automotive-carousel", "browser-window", "rich-text-editor", "workflow-builder"]);

export function ComponentExamples({ slug }: { slug: string }) {
  const [active, setActive] = useState<0 | 1>(0);
  const premium = isPremiumSlug(slug);
  const axes: Axis[] = premium
    ? simpleDemos.has(slug) ? ["color", "spacing"] : ["color", "theme", "spacing"]
    : getProfile(slug)?.axes ?? [];
  const icons = slug === "icons";
  if (!axes.length && !icons) return null;

  // Mount only the chosen example. Changing preset also resets local demo state.
  const preset = exampleStyles(axes, active);
  const demo: DemoPreset = {
    color: active === 0 ? "indigo" : "emerald",
    theme: active === 0 ? "modern" : "clean",
    spacing: active === 0 ? "2x" : "4x",
  };
  const preview = <ComponentRenderer slug={slug} preset={icons ? { animation: active === 0 ? "animated" : "static" } : preset} />;
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div role="group" aria-label="Example presets" className="grid gap-2 border-b border-border bg-muted/20 p-3 sm:grid-cols-2">
        {([0, 1] as const).map(index => {
          const { color, ...settings } = exampleStyles(axes, index);
          return (
            <button key={index} type="button" aria-pressed={active === index} onClick={() => setActive(index)}
              className="flex min-w-0 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-transparent px-4 py-3 text-left text-muted-foreground transition-colors hover:bg-muted aria-pressed:border-border aria-pressed:bg-background aria-pressed:text-foreground">
              <span className="inline-flex items-center gap-2 text-sm font-semibold capitalize">
                {!icons && <span aria-hidden className={index === 0 ? "size-2.5 rounded-full bg-indigo-500" : "size-2.5 rounded-full bg-emerald-500"} />}
                {icons ? index === 0 ? "Animated icons" : "Static icons" : color}
              </span>
              <span className="text-xs leading-5 text-muted-foreground">
                {Object.entries(settings).map(([key, value]) => key + " " + value).join(" · ")}
              </span>
            </button>
          );
        })}
      </div>
      <PreviewModeProvider key={slug + active} mode="example">
        {premium ? <ProDemoPresetProvider preset={demo}>{preview}</ProDemoPresetProvider> : preview}
      </PreviewModeProvider>
    </div>
);
}
