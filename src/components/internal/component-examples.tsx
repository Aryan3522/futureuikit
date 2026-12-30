"use client";

import React from "react";
import { ComponentRenderer } from "@/registry/ComponentRenderer";
import { PreviewModeProvider } from "@/route-components/preview-engine/preview-context";
import { ProDemoPresetProvider } from "@/components/internal/pro-demos/demo-shell";
import { isPremiumSlug } from "@/lib/site-config";
import { componentsList } from "@/data/component-library-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Accordion } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { BasicCard } from "@/components/ui/basic-card";
import { BasicLoader } from "@/components/ui/basic-loader";
import { Separator } from "@/components/ui/separator";

interface ExampleBlock {
  title: string;
  subtitle: string;
  content: React.ReactNode;
}

const SAMPLE_ACCORDION = [
  {
    title: "How do I install this?",
    content: "Run npx futureuikit add accordion to copy the source file directly into your repo.",
  },
  {
    title: "Does it support dark mode?",
    content: "Yes — every variant, color, and theme adapts seamlessly across light and dark modes.",
  },
];

const DEMO_COLORS = ["default", "indigo", "emerald", "rose", "amber", "violet"] as const;
const DEMO_SHAPES = ["default", "rounded", "square", "sharp"] as const;

function buildExamples(slug: string): ExampleBlock[] | null {
  switch (slug) {
    case "button":
    case "primary":
      return [
        {
          title: "Visual Variants",
          subtitle: "Compare solid, outline, ghost, and link styles side by side.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button variant="solid">Solid</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
            </div>
          ),
        },
        {
          title: "Color Shades",
          subtitle: "Default black & white alongside Future UI's shared palette keys.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {DEMO_COLORS.map((c) => (
                <Button key={c} variant="solid" color={c} className="capitalize">
                  {c}
                </Button>
              ))}
            </div>
          ),
        },
        {
          title: "Corner Shapes",
          subtitle: "Switch between default, rounded pill, square, and sharp corners.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {DEMO_SHAPES.map((s) => (
                <Button key={s} variant="outline" shape={s} className="capitalize">
                  {s}
                </Button>
              ))}
            </div>
          ),
        },
        {
          title: "Sizes",
          subtitle: "Consistent height and padding scales for every hierarchy.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button variant="solid" size="sm">Small</Button>
              <Button variant="solid" size="md">Medium</Button>
              <Button variant="solid" size="lg">Large</Button>
            </div>
          ),
        },
      ];

    case "accordion":
      return [
        {
          title: "Solid & Outline Variants",
          subtitle: "Clean expandable panels using solid and outline styles.",
          content: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              <Accordion variant="solid" items={SAMPLE_ACCORDION} />
              <Accordion variant="outline" items={SAMPLE_ACCORDION} />
            </div>
          ),
        },
        {
          title: "Color Accents",
          subtitle: "Indigo and emerald accent styling across light and dark mode.",
          content: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              <Accordion variant="outline" color="indigo" items={SAMPLE_ACCORDION} />
              <Accordion variant="outline" color="emerald" items={SAMPLE_ACCORDION} />
            </div>
          ),
        },
        {
          title: "Surface Themes",
          subtitle: "Contrast the default hairline container with clean and brutal themes.",
          content: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              <Accordion variant="ghost" theme="clean" items={SAMPLE_ACCORDION} />
              <Accordion variant="ghost" theme="brutal" items={SAMPLE_ACCORDION} />
            </div>
          ),
        },
        {
          title: "Corner Shapes",
          subtitle: "Match surrounding cards with rounded or square accordion frames.",
          content: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              <Accordion variant="outline" shape="rounded" items={SAMPLE_ACCORDION} />
              <Accordion variant="outline" shape="square" items={SAMPLE_ACCORDION} />
            </div>
          ),
        },
      ];

    case "badge":
      return [
        {
          title: "Variants",
          subtitle: "Solid, secondary, outline, and ghost badge treatments.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Badge variant="solid">Solid</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="ghost">Ghost</Badge>
            </div>
          ),
        },
        {
          title: "Color Palette",
          subtitle: "Consistent semantic and brand colors across themes.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {DEMO_COLORS.map((c) => (
                <Badge key={c} variant="secondary" color={c}>
                  {c}
                </Badge>
              ))}
            </div>
          ),
        },
        {
          title: "Shapes",
          subtitle: "Rounded pill, sharp micro-tag, and square badge corners.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Badge variant="outline" shape="default">Default</Badge>
              <Badge variant="outline" shape="rounded">Rounded</Badge>
              <Badge variant="outline" shape="sharp">Sharp</Badge>
              <Badge variant="outline" shape="square">Square</Badge>
            </div>
          ),
        },
        {
          title: "Spacing Scales",
          subtitle: "Compact labels through prominent hero pill badges.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Badge variant="solid" spacing="2x">2x</Badge>
              <Badge variant="solid" spacing="4x">4x</Badge>
              <Badge variant="solid" spacing="6x">6x</Badge>
            </div>
          ),
        },
      ];

    case "alert":
      return [
        {
          title: "Soft & Outline Variants",
          subtitle: "Subtle tinted banners and crisp hairline outlines.",
          content: (
            <div className="space-y-3 w-full max-w-lg">
              <Alert variant="soft" color="indigo" status="info" title="Heads up">
                Your workspace tokens are synced and ready to ship.
              </Alert>
              <Alert variant="outline" color="emerald" status="success" title="Deployment verified">
                All edge checks passed without warnings.
              </Alert>
            </div>
          ),
        },
        {
          title: "Solid Emphasis",
          subtitle: "High-contrast banners for critical notices.",
          content: (
            <div className="space-y-3 w-full max-w-lg">
              <Alert variant="solid" color="rose" status="error" title="Action required">
                Please review your billing details before retrying.
              </Alert>
              <Alert variant="solid" color="amber" status="warning" title="Scheduled maintenance">
                Brief read-only window expected tonight.
              </Alert>
            </div>
          ),
        },
        {
          title: "Corner Shapes",
          subtitle: "Square, sharp, default, and rounded banner geometry.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <Alert variant="soft" color="default" shape="rounded" title="Rounded">
                Soft pill-like container.
              </Alert>
              <Alert variant="soft" color="default" shape="square" title="Square">
                Architectural sharp edges.
              </Alert>
            </div>
          ),
        },
      ];

    case "input":
      return [
        {
          title: "Input Variants",
          subtitle: "Outline, solid, ghost, and underline styles.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              <Input variant="outline" placeholder="Outline input" />
              <Input variant="solid" placeholder="Solid input" />
              <Input variant="ghost" placeholder="Ghost input" />
              <Input variant="underline" placeholder="Underline input" />
            </div>
          ),
        },
        {
          title: "Color Focus States",
          subtitle: "Matched focus borders and rings across color keys.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              <Input color="indigo" placeholder="Indigo focus" />
              <Input color="emerald" placeholder="Emerald focus" />
            </div>
          ),
        },
        {
          title: "Validation & Disabled",
          subtitle: "Built-in error and disabled presentation states.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              <Input error defaultValue="invalid-email" />
              <Input disabled placeholder="Disabled field" />
            </div>
          ),
        },
      ];

    case "textarea":
      return [
        {
          title: "Variants",
          subtitle: "Outline, solid, and ghost multiline fields.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <Textarea variant="outline" rows={3} placeholder="Outline textarea…" />
              <Textarea variant="solid" rows={3} placeholder="Solid textarea…" />
            </div>
          ),
        },
        {
          title: "Color Accents",
          subtitle: "Indigo and violet focus themes.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <Textarea color="indigo" rows={3} placeholder="Indigo theme…" />
              <Textarea color="emerald" rows={3} placeholder="Emerald theme…" />
            </div>
          ),
        },
        {
          title: "Auto-Resize",
          subtitle: "Expands naturally as content grows.",
          content: (
            <div className="w-full max-w-md">
              <Textarea autoResize rows={2} placeholder="Type multiple lines to grow…" />
            </div>
          ),
        },
      ];

    case "switch":
      return [
        {
          title: "Color Shades",
          subtitle: "Spring-animated switches across Future UI color keys.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-5">
              {DEMO_COLORS.map((c) => (
                <Switch key={c} color={c} defaultChecked aria-label={`${c} switch`} />
              ))}
            </div>
          ),
        },
        {
          title: "Sizes",
          subtitle: "Small, medium, and large toggle scales.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Switch size="sm" defaultChecked aria-label="Small switch" />
              <Switch size="md" defaultChecked aria-label="Medium switch" />
              <Switch size="lg" defaultChecked aria-label="Large switch" />
            </div>
          ),
        },
        {
          title: "Shapes",
          subtitle: "Pill, sharp, and square switch geometry.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Switch shape="default" defaultChecked aria-label="Default switch" />
              <Switch shape="sharp" defaultChecked aria-label="Sharp switch" />
              <Switch shape="square" defaultChecked aria-label="Square switch" />
            </div>
          ),
        },
      ];

    case "checkbox":
      return [
        {
          title: "Color Shades",
          subtitle: "Checkboxes paired with matching focus rings.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-6">
              {["default", "indigo", "emerald", "rose"].map((c) => (
                <Checkbox
                  key={c}
                  color={c as "default" | "indigo" | "emerald" | "rose"}
                  defaultChecked
                  label={c}
                />
              ))}
            </div>
          ),
        },
        {
          title: "Shapes",
          subtitle: "Default, rounded, sharp, and square checkboxes.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-6">
              {DEMO_SHAPES.map((s) => (
                <Checkbox key={s} shape={s} defaultChecked label={s} />
              ))}
            </div>
          ),
        },
        {
          title: "Sizes & Disabled",
          subtitle: "Standard, large, and disabled states.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Checkbox size="sm" defaultChecked label="Small" />
              <Checkbox size="lg" defaultChecked label="Large" />
              <Checkbox disabled label="Disabled" />
            </div>
          ),
        },
      ];

    case "progress":
      return [
        {
          title: "Color Palettes",
          subtitle: "Smooth animated progress indicators.",
          content: (
            <div className="space-y-3 w-full max-w-md">
              <Progress value={72} color="default" />
              <Progress value={58} color="indigo" />
              <Progress value={84} color="emerald" />
              <Progress value={42} color="amber" />
            </div>
          ),
        },
        {
          title: "Sizes",
          subtitle: "Hairline, medium, and bold bar heights.",
          content: (
            <div className="space-y-4 w-full max-w-md">
              <Progress value={60} size="sm" color="indigo" />
              <Progress value={60} size="md" color="indigo" />
              <Progress value={60} size="lg" color="indigo" />
            </div>
          ),
        },
        {
          title: "Shapes",
          subtitle: "Rounded pill, sharp, and square progress tracks.",
          content: (
            <div className="space-y-3 w-full max-w-md">
              <Progress value={65} shape="default" />
              <Progress value={65} shape="sharp" />
              <Progress value={65} shape="square" />
            </div>
          ),
        },
      ];

    case "kbd":
      return [
        {
          title: "Shortcut Groups",
          subtitle: "Common command shortcuts for navigation and editors.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-5">
              <KbdGroup keys={["⌘", "K"]} />
              <KbdGroup keys={["Ctrl", "Shift", "P"]} />
              <Kbd>Esc</Kbd>
              <Kbd>↵</Kbd>
            </div>
          ),
        },
        {
          title: "Sizes",
          subtitle: "Scale cleanly inside inputs, menus, and docs.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-4">
              <KbdGroup keys={["⌘", "K"]} size="sm" />
              <KbdGroup keys={["⌘", "K"]} size="md" />
              <KbdGroup keys={["⌘", "K"]} size="lg" />
            </div>
          ),
        },
      ];

    case "basic-card":
    case "card":
      return [
        {
          title: "Color Accents",
          subtitle: "Monochrome default paired with indigo and emerald borders.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <BasicCard color="default" title="Monochrome" description="Clean default surface with crisp hairline border." />
              <BasicCard color="indigo" title="Electric Indigo" description="Subtle accent highlight for featured content." />
            </div>
          ),
        },
        {
          title: "Surface Shapes",
          subtitle: "Adapt corner radius to match your product shell.",
          content: (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <BasicCard shape="rounded" title="Rounded" description="Soft rounded geometry for modern SaaS layouts." />
              <BasicCard shape="square" title="Square" description="Sharp architectural edges for dense UIs." />
            </div>
          ),
        },
      ];

    case "basic-loader":
      return [
        {
          title: "Color Shades",
          subtitle: "Matches your active palette seamlessly.",
          content: (
            <div className="flex flex-wrap items-center justify-center gap-8">
              <BasicLoader color="default" />
              <BasicLoader color="indigo" />
              <BasicLoader color="emerald" />
              <BasicLoader color="rose" />
            </div>
          ),
        },
      ];

    case "skeleton":
      return [
        {
          title: "Profile & List Loading",
          subtitle: "Balanced placeholders matching real content heights.",
          content: (
            <div className="flex items-center gap-3 w-full max-w-sm rounded-xl border border-border bg-background p-4">
              <Skeleton className="h-10 w-10 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-2.5 w-full" />
              </div>
            </div>
          ),
        },
      ];

    case "separator":
      return [
        {
          title: "Horizontal & Vertical",
          subtitle: "Crisp hairline dividers for sections and toolbars.",
          content: (
            <div className="w-full max-w-md space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Future UI</p>
                <Separator />
                <div className="flex h-5 items-center gap-4 text-xs text-muted-foreground">
                  <span>Docs</span>
                  <Separator orientation="vertical" />
                  <span>Components</span>
                  <Separator orientation="vertical" />
                  <span>CLI</span>
                </div>
              </div>
            </div>
          ),
        },
      ];

    default:
      return null;
  }
}

// Heavy WebGL/canvas/global-overlay slugs: show 1 real live preview example to avoid
// spawning excessive WebGL contexts or competing global listeners on the same page.
const SINGLE_EXAMPLE_SLUGS = new Set([
  "automotive-carousel",
  "bmw-m4",
  "browser-window",
  "scifi-helmet",
  "noir-hero-3d",
  "icon-cloud",
  "icons",
  "dot-background",
  "particles",
  "perspective-grid",
  "point-cursor",
  "puzzle-video",
  "scroll-progress",
  "velocity-marquee",
  "workflow-builder",
]);

function buildFallbackExamples(slug: string): ExampleBlock[] {
  const item = componentsList.find((c) => c.slug === slug);
  const title = item?.title ?? slug;
  const isPro = isPremiumSlug(slug);

  if (isPro) {
    const firstProExample: ExampleBlock = {
      title: "Indigo Accent · Modern Style",
      subtitle: `${title} styled with Electric Indigo accent and modern glass surface.`,
      content: (
        <div className="w-full overflow-x-auto">
          <ProDemoPresetProvider preset={{ color: "indigo", variant: "outline", theme: "modern", shape: "rounded" }}>
            <PreviewModeProvider mode="showcase">
              <ComponentRenderer slug={slug} />
            </PreviewModeProvider>
          </ProDemoPresetProvider>
        </div>
      ),
    };

    if (SINGLE_EXAMPLE_SLUGS.has(slug)) {
      return [firstProExample];
    }

    return [
      firstProExample,
      {
        title: "Emerald Accent · Brutal Theme",
        subtitle: `${title} styled with Emerald accent and bold brutalist 4px border.`,
        content: (
          <div className="w-full overflow-x-auto">
            <ProDemoPresetProvider preset={{ color: "emerald", variant: "solid", theme: "brutal", shape: "sharp" }}>
              <PreviewModeProvider mode="showcase">
                <ComponentRenderer slug={slug} />
              </PreviewModeProvider>
            </ProDemoPresetProvider>
          </div>
        ),
      },
    ];
  }

  const firstExample: ExampleBlock = {
    title: "Outlined Surface Context",
    subtitle: `Live ${title} preview inside a crisp bordered card container.`,
    content: (
      <div className="w-full overflow-x-auto rounded-xl border border-border bg-card p-4">
        <PreviewModeProvider mode="showcase">
          <ComponentRenderer slug={slug} />
        </PreviewModeProvider>
      </div>
    ),
  };

  if (SINGLE_EXAMPLE_SLUGS.has(slug)) {
    return [firstExample];
  }

  return [
    firstExample,
    {
      title: "Compact Container Width",
      subtitle: `Responsive check for ${title} inside a narrower column layout.`,
      content: (
        <div className="mx-auto w-full max-w-xl overflow-x-auto rounded-xl border border-dashed border-foreground/25 bg-muted/25 p-4">
          <PreviewModeProvider mode="showcase">
            <ComponentRenderer slug={slug} />
          </PreviewModeProvider>
        </div>
      ),
    },
  ];
}

export function ComponentExamples({ slug }: { slug: string }) {
  const custom = buildExamples(slug);
  // Keep every component page consistent with 1–2 distinct previews above the custom playground.
  const examples = custom && custom.length > 0 ? custom.slice(0, 2) : buildFallbackExamples(slug);
  if (examples.length === 0) return null;

  return (
    <section id="examples" className="scroll-mt-24 space-y-5 pt-8 border-t border-border/60">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
          Examples
        </h2>
        <p className="text-sm text-foreground/70 leading-relaxed">
          Alternative variations and layout contexts before customizing below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {examples.map((ex, idx) => (
          <div
            key={ex.title}
            className="rounded-xl border border-border/80 bg-card overflow-hidden"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 bg-muted/25 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] tabular-nums tracking-[0.08em] text-muted-foreground">
                  0{idx + 1}
                </span>
                <h3 className="text-sm font-semibold tracking-[-0.01em] text-foreground">
                  {ex.title}
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">{ex.subtitle}</p>
            </div>
            <div className="relative flex min-h-[168px] w-full items-center justify-center p-6 sm:p-8 bg-background">
              {ex.content}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
