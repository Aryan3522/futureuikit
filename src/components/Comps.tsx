"use client";

import React, { useState, useMemo, useEffect } from"react";
import { componentsList } from"@/data/component-library-data";
import Link from"next/link";
import { useSearchParams } from"next/navigation";
import { cn } from"@/lib/utils";
import { Check, Copy, ArrowRight, Layers, Sparkles, Droplets, Grid, List, Link as LinkIcon, ChevronRight, PackageCheck, Code2, Crown, Terminal } from "lucide-react";
import { Search } from "@/components/ui/search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { KbdGroup } from "@/components/ui/kbd";
import { isPremiumSlug, PACKAGE_VERSION } from "@/lib/site-config";

type ViewMode ="list"|"grid"|"links";

function getShortPreview(text: string, maxChars = 90): string {
  const firstSentence = text.split(/(?<=[.!?])\s+/)[0]?.trim() || text.trim();
  if (firstSentence.length <= maxChars) return firstSentence;
  const trimmed = firstSentence.slice(0, maxChars);
  const lastSpace = trimmed.lastIndexOf(" ");
  return `${(lastSpace > 40 ? trimmed.slice(0, lastSpace) : trimmed).trim()}...`;
}

export default function Comps() {
 const [copiedId, setCopiedId] = useState<string | null>(null);
 const [viewMode, setViewMode] = useState<ViewMode>("list");
 const [mounted, setMounted] = useState(false);
 const [searchQuery, setSearchQuery] = useState("");

 const searchParams = useSearchParams();
 const activeTab = searchParams.get("tab") ??"components";

const selectedCategory = searchParams.get("category");

 useEffect(() => {
 const initTimeout = setTimeout(() => {
 setMounted(true);
 const savedMode = localStorage.getItem("future-ui-view-mode") as ViewMode;
 if (savedMode && ["list","grid","links"].includes(savedMode)) {
 setViewMode(savedMode);
 }
 }, 0);
 }, []);

 const handleViewModeChange = (mode: ViewMode) => {
 setViewMode(mode);
 localStorage.setItem("future-ui-view-mode", mode);
 };

 const copyText = (text: string, id: string) => {
 navigator.clipboard.writeText(text);
 setCopiedId(id);
 setTimeout(() => setCopiedId(null), 2000);
 };

 // Compute unique categories for mobile filter pills (when sidebar is hidden)
 const availableCategories = useMemo(() => {
  const counts = new Map<string, number>();
  for (const item of componentsList) {
   counts.set(item.type, (counts.get(item.type) || 0) + 1);
  }
  return Array.from(counts.entries())
   .map(([type, count]) => ({ type, count }))
   .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));
 }, []);

 // Filter components by selected category (or show all)
 const displayedComponents = useMemo(() => {
 let filtered = componentsList;
 if (selectedCategory) {
 filtered = filtered.filter(c => c.type === selectedCategory);
 }
 if (searchQuery.trim() !=="") {
 const q = searchQuery.toLowerCase();
 filtered = filtered.filter(c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
 }
 return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
 }, [selectedCategory, searchQuery]);

 return (
 <div className="w-full relative z-10 min-w-0">
 {/* Main Content Canvas */}
 <div className="flex-1 min-w-0 w-full">
 
 {activeTab ==="getting-started"&& (
 <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
 <section className="relative space-y-4">
 <Badge variant="outline" spacing="2x" className="font-mono-label text-[11px]">
 <Sparkles size={12} className="mr-1.5" /> Introduction
 </Badge>
 <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">Getting Started</h1>
 <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
 Future UI is a source-code-first component library for Next.js. Every component is yours to own, modify, and distribute — no npm dependency, no version lock-in, no abstraction layer between you and the DOM.
 </p>
 </section>

 {/* What is Future UI */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">What is Future UI?</h2>
 <p className="text-muted-foreground text-sm leading-relaxed">
 Future UI is not a package you install and forget. It is a CLI-driven collection of production-ready React components that land directly in your <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">src/components/ui/</code> folder as plain <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">.tsx</code> files. You get full control over every prop, every style, and every animation curve. No wrappers. No proprietary APIs. Just code you can edit immediately.
 </p>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
 {[
  { stat: componentsList.length + "+", label: "Components", desc: "And growing with every release" },
 { stat: "0", label: "Runtime Dependencies", desc: "All code compiles into your bundle" },
 { stat: "100%", label: "Source Ownership", desc: "Every file is yours to modify" },
 ].map((s) => (
 <div key={s.label} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl text-center">
 <div className="font-display text-3xl text-primary font-bold">{s.stat}</div>
 <div className="text-sm text-foreground font-medium mt-1">{s.label}</div>
 <div className="text-xs text-muted-foreground mt-1">{s.desc}</div>
 </div>
 ))}
 </div>
 </section>

 {/* Key Features */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Key Features</h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 {[
 { icon: "📝", title: "Source Code Ownership", desc: "Components are copied into your project as editable .tsx files. You control every line — no npm updates can break your UI, no abstraction hides implementation details." },
 { icon: "⚡", title: "Tailwind CSS v4 + CSS Variables", desc: "Every color, radius, and spacing token is a CSS custom property. Light and dark modes are driven by the same variable names with different HSL values — zero specificity battles." },
 { icon: "🎬", title: "Framer Motion 12", desc: "Animations use spring physics, layout animations, and gesture systems. GPU-composited properties only. 60fps is the floor, not the ceiling." },
 { icon: "📦", title: "CLI-First Distribution", desc: "No npm install. No package.json bloat. Run npx futureuikit add <component> and the source appears in your project. Dependencies are auto-resolved per component." },
 { icon: "🎨", title: "Semantic Design Tokens", desc: "Colors are named by role (background, foreground, primary, muted) not by value. Change one variable in globals.css and every component reflects the change." },
 { icon: "🌓", title: "Dark & Light Mode", desc: "Both themes are first-class citizens defined in the same CSS file. The .dark class toggles all variables simultaneously. No duplicated styles, no theme-specific overrides." },
 ].map((f) => (
 <div key={f.title} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl">
 <div className="text-xl mb-3">{f.icon}</div>
 <h3 className="font-display text-base text-foreground font-bold mb-2">{f.title}</h3>
 <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
 </div>
 ))}
 </div>
 </section>

 {/* Tech Stack */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Tech Stack</h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
 {[
 { name: "Next.js", version: "16+", role: "React framework with App Router" },
 { name: "React", version: "19", role: "UI runtime" },
 { name: "Tailwind CSS", version: "v4", role: "Utility-first CSS with @theme" },
 { name: "Framer Motion", version: "12", role: "Animation & gesture library" },
 { name: "TypeScript", version: "5+", role: "Type safety" },
 { name: "class-variance-authority", version: "-", role: "Component variant system" },
 { name: "clsx + tailwind-merge", version: "-", role: "Class name utilities" },
 { name: "Lucide React", version: "-", role: "Icon library" },
 ].map((t) => (
 <div key={t.name} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-4 rounded-xl">
 <div className="font-mono text-sm text-foreground font-bold">{t.name}</div>
 <div className="text-xs text-primary font-mono">{t.version}</div>
 <div className="text-xs text-muted-foreground mt-1">{t.role}</div>
 </div>
 ))}
 </div>
 </section>

 {/* Requirements */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Requirements</h2>
 <div className="space-y-3">
 {[
 { title: "Node.js 18+", desc: "Required to run the npx futureuikit CLI commands." },
 { title: "Next.js 14+ with App Router", desc: "Components are designed for the App Router directory structure and React Server Components compatibility." },
 { title: "Tailwind CSS v4", desc: "Uses the @theme inline directive and CSS variables. Not compatible with Tailwind v3 config-based theming." },
 { title: "@/* Path Alias", desc: "The CLI expects tsconfig.json to have a @/* alias pointing to your src/ directory for component placement." },
 { title: "Geist Sans + JetBrains Mono Fonts", desc: "Recommended fonts. Add via next/font in layout.tsx. Falls back to Inter / system-ui if not configured." },
 ].map((r) => (
 <div key={r.title} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-4 rounded-xl flex items-start gap-4">
 <div className="w-2 h-2 rounded-full bg-primary/60 mt-2 shrink-0"/>
 <div>
 <div className="text-sm text-foreground font-bold">{r.title}</div>
 <div className="text-xs text-muted-foreground mt-0.5">{r.desc}</div>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Quick Start */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Quick Start</h2>
 <p className="text-muted-foreground text-sm -mt-4">Install any component in two commands.</p>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="bg-foreground/5 border-b border-foreground/10 px-4 py-3 flex items-center gap-2">
 <span className="font-mono text-xs text-muted-foreground">terminal</span>
 </div>
 <div className="p-5 font-mono text-sm space-y-3">
 <div className="flex justify-between items-center">
 <div className="flex items-center gap-4">
 <span className="text-primary">$</span>
 <span>npx futureuikit init</span>
 </div>
 <button onClick={() => copyText("npx futureuikit init","gs-init")} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none">
 {copiedId ==="gs-init"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 <div className="text-muted-foreground text-xs"># Configures Tailwind, global CSS, utils, and path alias</div>
 <div className="flex justify-between items-center pt-2 border-t border-foreground/5">
 <div className="flex items-center gap-4">
 <span className="text-primary">$</span>
 <span>npx futureuikit add button card modal</span>
 </div>
 <button onClick={() => copyText("npx futureuikit add button card modal","gs-add")} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none">
 {copiedId ==="gs-add"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 <div className="text-muted-foreground text-xs"># Adds components to src/components/ui/</div>
 </div>
 </div>
 </section>

 {/* Project Structure */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Project Structure</h2>
 <p className="text-muted-foreground text-sm -mt-4">After running <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">init</code> and adding a few components, your project will look like this:</p>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="p-5 font-mono text-xs text-foreground/80 leading-loose overflow-x-auto">
 <pre>{`your-project/
├── src/
│   ├── app/
│   │   ├── globals.css      # Theme variables + @theme block
│   │   ├── layout.tsx       # Font imports + providers
│   │   └── page.tsx         # Your app
│   ├── components/
│   │   └── ui/
│   │       ├── button.tsx   # Added via CLI
│   │       ├── card.tsx     # Added via CLI
│   │       └── modal.tsx    # Added via CLI
│   └── lib/
│       └── utils.ts         # cn() helper for class merging
├── tsconfig.json            # @/* alias configured
└── package.json`}</pre>
 </div>
 </div>
 </section>

 {/* First Steps */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">First Steps</h2>
 <div className="space-y-4">
 {[
 { step: "1", title: "Initialize", desc: "Run npx futureuikit init at your project root. This sets up globals.css with all design tokens, installs clsx + tailwind-merge, and configures your @/* path alias." },
 { step: "2", title: "Explore the Library", desc: "Browse the Components Directory tab to see every available component. Each component page shows a live preview, source code, and usage examples." },
 { step: "3", title: "Add a Component", desc: "Run npx futureuikit add <name> for each component you need. You can add multiple at once: npx futureuikit add button card badge toast." },
 { step: "4", title: "Import and Use", desc: "Import components from @/components/ui/. They work like any React component — no providers, no context wrappers, no setup." },
 { step: "5", title: "Customize", desc: "Open the .tsx file and edit directly. Change colors, sizes, animations — it is your code now. The theme variables in globals.css control all components globally." },
 ].map((s) => (
 <div key={s.step} className="flex items-start gap-4">
 <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-mono text-sm font-bold shrink-0">{s.step}</div>
 <div className="min-w-0">
 <h3 className="font-display text-base text-foreground font-bold mb-1">{s.title}</h3>
 <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Next Steps */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Next Steps</h2>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
 {[
 { title: "Browse Components", desc: "Explore the full component library with live previews and code samples.", link: "/components", label: "Components →" },
 { title: "Learn Theming", desc: "Understand how CSS variables power light and dark mode across all components.", tab: "theming", label: "Theming →" },
 { title: "View Philosophy", desc: "Understand the design decisions behind the library architecture.", tab: "philosophy", label: "Philosophy →" },
 ].map((n) => (
 <Link key={n.title} href={n.link || `/components?tab=${n.tab}`} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl block hover:border-primary/30 transition-all duration-300 group">
 <h3 className="font-display text-sm text-foreground font-bold mb-1">{n.title}</h3>
 <p className="text-xs text-muted-foreground mb-3">{n.desc}</p>
 <span className="text-xs text-primary font-mono group-hover:underline">{n.label}</span>
 </Link>
 ))}
 </div>
 </section>
 </div>
 )}

 {activeTab ==="installation"&& (
 <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
 <section className="relative space-y-4">
 <Badge variant="outline" spacing="2x" className="font-mono-label text-[11px]">
 <PackageCheck size={12} className="mr-1.5" /> Deployment
 </Badge>
 <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">Installation</h1>
 <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
 Future UI ships source code through a CLI — no npm package to install, no version lock-in, no dependency bloat. You own every line from the first command.
 </p>
 </section>

 {/* Quick Start */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Quick Start</h2>
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-8 rounded-xl">
 <p className="text-muted-foreground text-sm mb-6">Run these two commands to add any component to your Next.js project.</p>
 <div className="space-y-4">
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="bg-foreground/5 border-b border-foreground/10 px-4 py-3 flex items-center gap-2">
 <span className="font-mono text-xs text-muted-foreground">terminal</span>
 </div>
 <div className="p-4 font-mono text-sm text-foreground/80 flex justify-between items-center">
 <div className="flex items-center gap-4">
 <span className="text-primary">$</span>
 <span>npx futureuikit init</span>
 </div>
 <button onClick={() => copyText("npx futureuikit init","qs-init")} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId ==="qs-init"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 </div>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="bg-foreground/5 border-b border-foreground/10 px-4 py-3 flex items-center gap-2">
 <span className="font-mono text-xs text-muted-foreground">terminal</span>
 </div>
 <div className="p-4 font-mono text-sm text-foreground/80 flex justify-between items-center">
 <div className="flex items-center gap-4">
 <span className="text-primary">$</span>
 <span>npx futureuikit add &lt;component-name&gt;</span>
 </div>
 <button onClick={() => copyText("npx futureuikit add <component-name>","qs-add")} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId ==="qs-add"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* Step by Step */}
 <section className="space-y-8">
 <h2 className="font-display text-2xl text-foreground">Step-by-Step Guide</h2>

 <div className="space-y-6">
 <div className="flex items-start gap-5">
 <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-display text-lg font-bold shrink-0 mt-0.5">1</div>
 <div className="min-w-0">
 <h3 className="font-display text-xl text-foreground mb-2">Initialize Your Project</h3>
 <p className="text-muted-foreground text-sm leading-relaxed mb-4">
 Run the init command at the root of your Next.js project. This will configure the Tailwind CSS v4 <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">@theme</code> block, set up the global CSS file with all design tokens, install base utilities (<code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">clsx</code>, <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">tailwind-merge</code>), and create the <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">@/*</code> path alias if missing.
 </p>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="p-4 font-mono text-sm text-foreground/80 flex justify-between items-center">
 <div className="flex items-center gap-4">
 <span className="text-primary">$</span>
 <span>npx futureuikit init</span>
 </div>
 <button onClick={() => copyText("npx futureuikit init","inst-step1")} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId ==="inst-step1"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 </div>
 </div>
 </div>

 <div className="flex items-start gap-5">
 <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-display text-lg font-bold shrink-0 mt-0.5">2</div>
 <div className="min-w-0">
 <h3 className="font-display text-xl text-foreground mb-2">Add Individual Components</h3>
 <p className="text-muted-foreground text-sm leading-relaxed mb-4">
 Browse the <Link href="/components" className="text-primary underline underline-offset-2 hover:no-underline">component library</Link> and add what you need. Each component is installed as a standalone file at <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">src/components/ui/&lt;name&gt;.tsx</code>. The CLI resolves dependencies automatically — if a component requires <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">framer-motion</code>, it gets installed on the spot.
 </p>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="p-4 font-mono text-sm text-foreground/80 flex justify-between items-center">
 <div className="flex items-center gap-4">
 <span className="text-primary">$</span>
 <span>npx futureuikit add navbar</span>
 </div>
 <button onClick={() => copyText("npx futureuikit add navbar","inst-step2")} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId ==="inst-step2"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 </div>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden mt-3">
 <div className="p-4 font-mono text-sm text-foreground/80 flex justify-between items-center">
 <div className="flex items-center gap-4">
 <span className="text-primary">$</span>
 <span>npx futureuikit add button card modal toast</span>
 </div>
 <button onClick={() => copyText("npx futureuikit add button card modal toast","inst-step2b")} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId ==="inst-step2b"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 </div>
 <p className="text-xs text-muted-foreground mt-2">You can add multiple components in a single command.</p>
 </div>
 </div>

 <div className="flex items-start gap-5">
 <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-display text-lg font-bold shrink-0 mt-0.5">3</div>
 <div className="min-w-0">
 <h3 className="font-display text-xl text-foreground mb-2">Import &amp; Use</h3>
 <p className="text-muted-foreground text-sm leading-relaxed mb-4">
 Every component is a standard React export. Import it like any other local file and use it in your JSX. No context providers, no wrappers, no setup ceremony.
 </p>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="bg-foreground/5 border-b border-foreground/10 px-4 py-3 flex items-center justify-between gap-2">
 <span className="font-mono text-xs text-muted-foreground">app/page.tsx</span>
 <button onClick={() => copyText(`import { Button } from "@/components/ui/button"\nimport { Card } from "@/components/ui/card"\nimport { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle } from "@/components/ui/modal"\n\nexport default function Page() {\n  return (\n    <Card>\n      <Modal>\n        <ModalTrigger asChild>\n          <Button variant="solid" color="indigo">\n            Open Modal\n          </Button>\n        </ModalTrigger>\n        <ModalContent>\n          <ModalHeader>\n            <ModalTitle>Hello Future UI</ModalTitle>\n          </ModalHeader>\n        </ModalContent>\n      </Modal>\n    </Card>\n  )\n}`,"inst-import")} className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none" aria-label="Copy example code">
 {copiedId ==="inst-import"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 <div className="p-4 font-mono text-sm text-foreground/80 overflow-x-auto">
 <pre>{`import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle } from "@/components/ui/modal"

export default function Page() {
  return (
    <Card>
      <Modal>
        <ModalTrigger asChild>
          <Button variant="solid" color="indigo">
            Open Modal
          </Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Hello Future UI</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>
    </Card>
  )
}`}</pre>
 </div>
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* CLI Reference */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">CLI Reference</h2>
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 rounded-xl overflow-hidden">
 <div className="space-y-0 divide-y divide-foreground/5">
 {[
 { cmd: "npx futureuikit init", desc: "Initialize the project — sets up Tailwind, globals.css, path alias, and base utilities." },
 { cmd: "npx futureuikit add <name>", desc: "Install a single component by its registry slug (e.g., button, card, modal)." },
 { cmd: "npx futureuikit add <a> <b> <c>", desc: "Install multiple components in one command." },
 { cmd: "npx futureuikit list", desc: "List all available components in the registry." },
 { cmd: "npx futureuikit --help", desc: "Show all CLI commands and flags." },
 ].map((c, i) => (
 <div key={i} className="p-5 flex items-start gap-4">
 <code className="text-xs text-primary font-mono bg-primary/5 px-2 py-1 rounded shrink-0 mt-0.5">{c.cmd}</code>
 <p className="text-xs text-muted-foreground">{c.desc}</p>
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* What You Can Build */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">What You Can Build</h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
 {[
 { icon: "🖥", title: "Interactive Dashboards", desc: "Data-rich admin panels with animated charts, modals, toggles, and slide-out navigation." },
 { icon: "🎬", title: "Landing Pages", desc: "Cinematic hero sections with 3D backgrounds, marquee testimonials, and scroll-driven animations." },
 { icon: "📱", title: "SaaS Interfaces", desc: "Form builders, filter panels, file uploaders, and feedback widgets with validation and state management." },
 { icon: "🎮", title: "Game UIs", desc: "HUD-style interfaces with glass panels, glitch text, health bars, and skill tree components." },
 { icon: "📄", title: "Documentation Sites", desc: "Typographic systems, code highlighters, tabbed interfaces, and responsive sidebars." },
 { icon: "🛒", title: "E-Commerce", desc: "Product cards with 3D previews, carousels, animated cart drawers, and checkout forms." },
 ].map((b) => (
 <div key={b.title} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl">
 <div className="text-xl mb-3">{b.icon}</div>
 <h3 className="font-display text-sm text-foreground font-bold mb-1">{b.title}</h3>
 <p className="text-xs text-muted-foreground leading-relaxed">{b.desc}</p>
 </div>
 ))}
 </div>
 </section>

 {/* Prerequisites */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Prerequisites</h2>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl">
 <h4 className="font-mono text-xs text-foreground font-bold mb-2">Next.js 14+</h4>
 <p className="text-xs text-muted-foreground">App Router with the <code className="text-primary text-[10px] font-mono bg-foreground/5 px-1 rounded">@/*</code> path alias configured in <code className="text-primary text-[10px] font-mono bg-foreground/5 px-1 rounded">tsconfig.json</code>.</p>
 </div>
 <div className="bg-foreground/[0.03] backdrop-blur-[40px] border border-foreground/10 p-5 rounded-xl">
 <h4 className="font-mono text-xs text-foreground font-bold mb-2">Tailwind CSS v4</h4>
 <p className="text-xs text-muted-foreground">Uses the <code className="text-primary text-[10px] font-mono bg-foreground/5 px-1 rounded">@theme inline</code> directive and CSS variables for theming.</p>
 </div>
 <div className="bg-foreground/[0.03] backdrop-blur-[40px] border border-foreground/10 p-5 rounded-xl">
 <h4 className="font-mono text-xs text-foreground font-bold mb-2">Node.js 18+</h4>
 <p className="text-xs text-muted-foreground">Required to run the <code className="text-primary text-[10px] font-mono bg-foreground/5 px-1 rounded">npx futureuikit</code> CLI commands.</p>
 </div>
 </div>
 <div className="bg-primary/5 border border-primary/20 p-6 rounded-xl">
 <div className="flex items-center gap-3 text-primary font-bold text-sm mb-2">
 <Code2 size={16} /> Path Alias Required
 </div>
 <p className="text-muted-foreground text-sm leading-relaxed">
 Ensure your <code className="text-foreground font-bold bg-foreground/10 px-1 py-0.5 rounded">tsconfig.json</code> has the <code className="text-primary">@/*</code> path alias configured pointing to your <code className="text-primary">src/</code> directory. The CLI relies on this to structure your components at <code className="text-foreground font-bold bg-foreground/10 px-1 py-0.5 rounded">src/components/ui/</code>.
 </p>
 </div>
 </section>
 </div>
 )}

 {activeTab ==="philosophy"&& (
 <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
 <section className="relative space-y-4">
 <Badge variant="outline" spacing="2x" className="font-mono-label text-[11px]">
 <Layers size={12} className="mr-1.5" /> Architecture
 </Badge>
 <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">Core Philosophy</h1>
 <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
 Future UI is not a traditional dependency. It is a curated collection of source code that you copy, paste, and completely own. Every decision — from the CLI distribution model to the animation architecture — follows a set of strict principles.
 </p>
 </section>

 {/* Pillars */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Design Pillars</h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 {[
 { icon: "◈", title: "Zero Abstraction", desc: "When you use an npm package for UI, you are locked into the creator&apos;s API. With Future UI, you get the raw React and Tailwind code — no wrapper components, no proprietary abstractions, no breaking version upgrades. If a button needs a specific animation, you just edit the file directly." },
 { icon: "✦", title: "Spatial Aesthetics", desc: "Our design language relies on depth, lighting, and physics rather than flat colors. We use deep background blurs, sub-pixel borders, and GPU-accelerated motion curves. Every surface has weight, every transition has friction, every shadow has a light source." },
 { icon: "⚡", title: "Performance by Default", desc: "Components are compiled into your bundle at build time — no tree-shaking needed, no runtime overhead. Animations use GPU-composited properties (transform, opacity). CSS is purged by Tailwind JIT. The result: zero unused bytes in production." },
 { icon: "📦", title: "CLI-First Distribution", desc: "Instead of publishing to npm and waiting for downstream updates, Future UI ships source code via its CLI. You run a command, a file appears in your project. No version lock-in, no dependency hell, no migration guides. You own the code instantly." },
 { icon: "🎯", title: "Framer Motion Native", desc: "Motion is not an afterthought — it is baked into the component architecture from day one. Every animation uses Framer Motion's spring physics and gesture system. Layout animations, exit animations, drag, and scroll-linked motion are all first-class primitives." },
 { icon: "🎨", title: "Semantic Theming", desc: "Colors are defined as CSS custom properties mapped through Tailwind's @theme directive. Light and dark modes share the same token names with different HSL values. Change one variable and every component reflects the change — no overrides, no specificity battles." },
 ].map((p) => (
 <div key={p.title} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-8 rounded-xl group hover:border-primary/30 transition-all duration-300">
 <div className="text-2xl mb-4">{p.icon}</div>
 <h3 className="font-display text-xl text-foreground font-bold mb-3">{p.title}</h3>
 <p className="text-muted-foreground text-sm leading-relaxed">{p.desc}</p>
 </div>
 ))}
 </div>
 </section>

 {/* Principles List */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Core Principles</h2>
 <div className="space-y-4">
 {[
 { num: "01", title: "Copy, Don't Import", desc: "Every component is designed to be copied into your project. You get the source, not a black box. This means zero API surface lock-in and complete freedom to modify." },
 { num: "02", title: "Motion is Material", desc: "Animations are not decoration — they communicate state, direction, and hierarchy. Spring physics over linear transitions. GPU-composited properties only. 60fps as a minimum, not a target." },
 { num: "03", title: "Dark-First, Light-Always", desc: "The default palette centers on absolute black backgrounds and luminous accents. Light mode is a first-class citizen derived from the same token system, not an afterthought." },
 { num: "04", title: "CLI over Package Manager", desc: "npm packages version-lock your UI. The CLI gives you the source on demand. You stay on your schedule, not the library's release cycle." },
 { num: "05", title: "Minimal Runtime, Maximal DX", desc: "Tailwind JIT purges unused styles at build time. Framer Motion lazy-loads what it needs. TypeScript types are generated from component source, not hand-maintained." },
 ].map((pr) => (
 <div key={pr.num} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl flex gap-5">
 <span className="font-mono text-2xl font-bold text-primary shrink-0 leading-none mt-0.5">{pr.num}</span>
 <div>
 <h3 className="font-display text-lg text-foreground font-bold mb-1">{pr.title}</h3>
 <p className="text-muted-foreground text-sm leading-relaxed">{pr.desc}</p>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Architecture Diagram */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Architecture Overview</h2>
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-8 rounded-xl">
 <div className="flex flex-col md:flex-row items-stretch gap-4 md:gap-0">
 {[
 { layer: "Components", items: "Button, Card, Modal, Form, Animation", desc: "Copy-paste React + Tailwind source files" },
 { layer: "System", items: "Typography, Theme tokens, Spacing, Radius", desc: "CSS variables + @theme inline directives" },
 { layer: "Motion", items: "Framer Motion, Spring physics, Layout animations", desc: "Declarative animation primitives" },
 { layer: "CLI", items: "npx futureuikit add <component>", desc: "Source distribution on demand" },
 ].map((a, i) => (
 <React.Fragment key={a.layer}>
 <div className="flex-1 text-center p-4">
 <div className="text-[10px] font-mono text-muted-foreground mb-2 uppercase tracking-widest">{a.layer}</div>
 <div className="text-xs text-foreground font-medium mb-1">{a.items}</div>
 <div className="text-[10px] text-muted-foreground">{a.desc}</div>
 </div>
 {i < 3 && <div className="hidden md:flex items-center text-muted-foreground/30 px-2">→</div>}
 </React.Fragment>
 ))}
 </div>
 </div>
 </section>
 </div>
 )}

 {activeTab ==="theming"&& (
 <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
 <section className="relative space-y-4">
 <Badge variant="outline" spacing="2x" className="font-mono-label text-[11px]">
 <Droplets size={12} className="mr-1.5" /> Design System
 </Badge>
 <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">Theming</h1>
 <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
 Tailwind CSS 4.0 natively handles theming via CSS variables. Future UI uses a precise set of variables to control everything from background depth to luminous highlights.
 </p>
 </section>

 {/* Color Tokens */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Color Tokens</h2>
  <p className="text-muted-foreground text-sm -mt-4">Every color is defined as a CSS variable in <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">globals.css</code> and mapped through Tailwind&apos;s <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">@theme inline</code> directive so you can use them as <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">bg-background</code>, <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">text-foreground</code>, etc.</p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {[
 { name: "background", var: "--color-background", cls: "bg-background", desc: "Page background — absolute black (dark) / white (light)" },
 { name: "foreground", var: "--color-foreground", cls: "text-foreground", desc: "Primary text color" },
 { name: "card", var: "--color-card", cls: "bg-card", desc: "Card surface background" },
 { name: "card-foreground", var: "--color-card-foreground", cls: "text-card-foreground", desc: "Card text color" },
 { name: "popover", var: "--color-popover", cls: "bg-popover", desc: "Dropdown / popover surface" },
 { name: "popover-foreground", var: "--color-popover-foreground", cls: "text-popover-foreground", desc: "Popover text color" },
 { name: "primary", var: "--color-primary", cls: "bg-primary text-primary-foreground", desc: "Accent color — violet (dark) / gray (light)" },
 { name: "secondary", var: "--color-secondary", cls: "bg-secondary text-secondary-foreground", desc: "Secondary accent — lavender (dark) / light gray (light)" },
 { name: "muted", var: "--color-muted", cls: "bg-muted", desc: "Subtle background for secondary surfaces" },
 { name: "muted-foreground", var: "--color-muted-foreground", cls: "text-muted-foreground", desc: "Secondary / subdued text" },
 { name: "accent", var: "--color-accent", cls: "bg-accent text-accent-foreground", desc: "Hover / interactive surface" },
 { name: "accent-foreground", var: "--color-accent-foreground", cls: "text-accent-foreground", desc: "Text on accent surfaces" },
 { name: "destructive", var: "--color-destructive", cls: "bg-destructive text-destructive-foreground", desc: "Error / destructive actions — red" },
 { name: "destructive-foreground", var: "--color-destructive-foreground", cls: "text-destructive-foreground", desc: "Text on destructive surfaces" },
 { name: "border", var: "--color-border", cls: "border-border", desc: "Default border color" },
 { name: "input", var: "--color-input", cls: "border-input", desc: "Form input border" },
 { name: "ring", var: "--color-ring", cls: "ring-ring", desc: "Focus ring color — matches primary" },
 ].map((t) => (
 <div key={t.name} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl flex items-start gap-4">
 <div className={"w-10 h-10 rounded-lg shrink-0 border border-border/50 " + t.cls} />
 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2 mb-1">
 <span className="font-mono text-sm font-bold text-foreground">{t.name}</span>
 <code className="text-[10px] text-muted-foreground font-mono bg-foreground/5 px-1.5 py-0.5 rounded">{t.var}</code>
 </div>
 <div className="flex items-center gap-2">
 <code className="text-[11px] text-primary font-mono">{t.cls}</code>
 <button onClick={() => copyText(t.cls, "theme-token-" + t.name)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none">
 {copiedId === "theme-token-" + t.name ? <Check size={12} /> : <Copy size={12} />}
 </button>
 </div>
 <p className="text-xs text-muted-foreground mt-1">{t.desc}</p>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Light / Dark Values */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Light &amp; Dark Values</h2>
 <p className="text-muted-foreground text-sm -mt-4">The <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">:root</code> block holds light mode values; the <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">.dark</code> class overrides them. Toggle the theme to see the change.</p>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl">
 <h3 className="font-mono text-sm text-foreground font-bold mb-4 flex items-center gap-2">
 <span className="w-3 h-3 rounded-full bg-amber-400"/> Light <code className="text-[10px] font-normal text-muted-foreground">:root</code>
 </h3>
 <div className="space-y-1.5 font-mono text-[11px] text-muted-foreground">
 <div><span className="text-foreground">--background</span>: 240 10% 100%</div>
 <div><span className="text-foreground">--foreground</span>: 240 10% 3.9%</div>
 <div><span className="text-foreground">--primary</span>: 239 84% 60%</div>
 <div><span className="text-foreground">--secondary</span>: 258 84% 58%</div>
 <div><span className="text-foreground">--muted</span>: 240 4.8% 95.9%</div>
 <div><span className="text-foreground">--muted-foreground</span>: 240 3.8% 46.1%</div>
 <div><span className="text-foreground">--border</span>: 240 5.9% 90%</div>
 <div><span className="text-foreground">--ring</span>: 239 84% 60%</div>
 </div>
 </div>
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl">
 <h3 className="font-mono text-sm text-foreground font-bold mb-4 flex items-center gap-2">
 <span className="w-3 h-3 rounded-full bg-zinc-800 border border-zinc-600"/> Dark <code className="text-[10px] font-normal text-muted-foreground">.dark</code>
 </h3>
 <div className="space-y-1.5 font-mono text-[11px] text-muted-foreground">
 <div><span className="text-foreground">--background</span>: 0 0% 0%</div>
 <div><span className="text-foreground">--foreground</span>: 20 6% 90%</div>
 <div><span className="text-foreground">--primary</span>: 0 0% 78%</div>
 <div><span className="text-foreground">--secondary</span>: 258 100% 87%</div>
 <div><span className="text-foreground">--muted</span>: 0 0% 8%</div>
 <div><span className="text-foreground">--muted-foreground</span>: 20 5% 65%</div>
 <div><span className="text-foreground">--border</span>: 0 0% 20%</div>
 <div><span className="text-foreground">--ring</span>: 258 90% 66%</div>
 </div>
 </div>
 </div>
 </section>

 {/* Radius & Animations */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Radius &amp; Animation Tokens</h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl">
 <h3 className="font-mono text-sm text-foreground font-bold mb-4">Border Radius</h3>
 <div className="space-y-3">
 {[
 { name: "--radius-lg", value: "0.5rem", demo: "rounded-lg", size: "lg" },
 { name: "--radius-md", value: "calc(0.5rem - 2px)", demo: "rounded-md", size: "md" },
 { name: "--radius-sm", value: "calc(0.5rem - 4px)", demo: "rounded-sm", size: "sm" },
 ].map((r) => (
 <div key={r.name} className="flex items-center gap-4">
 <div className={"w-12 h-12 bg-primary/20 border border-primary/30 " + r.demo} />
 <div>
 <div className="font-mono text-xs text-foreground">{r.name}</div>
 <div className="text-[11px] text-muted-foreground font-mono">{r.value}</div>
 <div className="text-[11px] text-muted-foreground font-mono">{r.demo}</div>
 </div>
 </div>
 ))}
 </div>
 </div>
 <div className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl">
 <h3 className="font-mono text-sm text-foreground font-bold mb-4">Keyframe Animations</h3>
 <div className="space-y-3 font-mono text-[11px] text-muted-foreground">
 {[
 { name: "accordion-down", css: "from { height: 0 } to { height: var(--radix-accordion-content-height) }" },
 { name: "accordion-up", css: "from { height: var(--radix-accordion-content-height) } to { height: 0 }" },
 { name: "marquee-x", css: "from { transform: translateX(0) } to { transform: translateX(calc(-100% - var(--gap))) }" },
 { name: "marquee-y", css: "from { transform: translateY(0) } to { transform: translateY(calc(-100% - var(--gap))) }" },
 { name: "hero-fade-up", css: "from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: translateY(0) }" },
 { name: "hero-fade-in", css: "from { opacity: 0 } to { opacity: 1 }" },
 ].map((a) => (
 <div key={a.name}>
 <code className="text-primary text-xs">{a.name}</code>
 <div className="pl-3 border-l border-border/30 mt-0.5">{a.css}</div>
 </div>
 ))}
 </div>
 </div>
 </div>
 </section>

 {/* Utility Classes */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Utility Classes</h2>
 <p className="text-muted-foreground text-sm -mt-4">Pre-built glass, glow, and noise utilities applied via className.</p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {[
 { name: "glass-mantle", cls: "glass-mantle", desc: "Subtle frosted surface — 3% white bg, 20px blur, white border." },
 { name: "glass-heavy", cls: "glass-heavy", desc: "Deeper frosted surface — 2% white bg, 40px blur, white border." },
 { name: "luminous-glow", cls: "luminous-glow", desc: "Soft violet box-shadow glow (15% opacity)." },
 { name: "noise-overlay", cls: "noise-overlay", desc: "CSS-only noise texture via repeating-linear-gradient." },
 ].map((u) => (
 <div key={u.name} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl">
 <h3 className="font-mono text-sm text-foreground font-bold mb-1">{u.name}</h3>
 <p className="text-muted-foreground text-xs mb-3">{u.desc}</p>
 <div className="p-3 bg-foreground/5 rounded border border-foreground/10 font-mono text-[11px] text-muted-foreground flex justify-between items-center">
 <span>{u.cls}</span>
 <button onClick={() => copyText(u.cls, "theme-util-" + u.name)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId === "theme-util-" + u.name ? <Check size={14} /> : <Copy size={14} />}
 </button>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* @theme Code Block */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">@theme Block</h2>
 <p className="text-muted-foreground text-sm -mt-4">Copy the full <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">@theme inline</code> block from <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">globals.css</code> to customize the theme in your project.</p>
 <div className="bg-card border border-foreground/10 rounded-xl overflow-hidden">
 <div className="bg-foreground/5 border-b border-foreground/10 px-4 py-3 flex items-center gap-2">
 <span className="font-mono text-xs text-muted-foreground">globals.css</span>
 </div>
 <div className="p-6 font-mono text-sm text-foreground/80 overflow-x-auto flex justify-between items-start">
 <pre>
 <code className="text-primary">@theme</code> {` inline {\n --color-background: hsl(var(--background));\n --color-foreground: hsl(var(--foreground));\n --color-card: hsl(var(--card));\n --color-card-foreground: hsl(var(--card-foreground));\n --color-popover: hsl(var(--popover));\n --color-popover-foreground: hsl(var(--popover-foreground));\n --color-primary: hsl(var(--primary));\n --color-primary-foreground: hsl(var(--primary-foreground));\n --color-secondary: hsl(var(--secondary));\n --color-secondary-foreground: hsl(var(--secondary-foreground));\n --color-muted: hsl(var(--muted));\n --color-muted-foreground: hsl(var(--muted-foreground));\n --color-accent: hsl(var(--accent));\n --color-accent-foreground: hsl(var(--accent-foreground));\n --color-destructive: hsl(var(--destructive));\n --color-destructive-foreground: hsl(var(--destructive-foreground));\n --color-border: hsl(var(--border));\n --color-input: hsl(var(--input));\n --color-ring: hsl(var(--ring));\n --radius-lg: var(--radius);\n --radius-md: calc(var(--radius) - 2px);\n --radius-sm: calc(var(--radius) - 4px);\n}`}
 </pre>
 <button 
 onClick={() => copyText(`@theme inline {\n --color-background: hsl(var(--background));\n --color-foreground: hsl(var(--foreground));\n --color-card: hsl(var(--card));\n --color-card-foreground: hsl(var(--card-foreground));\n --color-popover: hsl(var(--popover));\n --color-popover-foreground: hsl(var(--popover-foreground));\n --color-primary: hsl(var(--primary));\n --color-primary-foreground: hsl(var(--primary-foreground));\n --color-secondary: hsl(var(--secondary));\n --color-secondary-foreground: hsl(var(--secondary-foreground));\n --color-muted: hsl(var(--muted));\n --color-muted-foreground: hsl(var(--muted-foreground));\n --color-accent: hsl(var(--accent));\n --color-accent-foreground: hsl(var(--accent-foreground));\n --color-destructive: hsl(var(--destructive));\n --color-destructive-foreground: hsl(var(--destructive-foreground));\n --color-border: hsl(var(--border));\n --color-input: hsl(var(--input));\n --color-ring: hsl(var(--ring));\n --radius-lg: var(--radius);\n --radius-md: calc(var(--radius) - 2px);\n --radius-sm: calc(var(--radius) - 4px);\n}`,"theme-block")}
 className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4 mt-1"
 >
 {copiedId ==="theme-block"? <Check size={16} /> : <Copy size={16} />}
 </button>
 </div>
 </div>
 </section>
 </div>
 )}

 {activeTab === "typography" && (
 <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
 <section className="relative space-y-4">
 <Badge variant="outline" spacing="2x" className="font-mono-label text-[11px]">
 <LinkIcon size={12} className="mr-1.5" /> Typography
 </Badge>
 <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">Typography</h1>
 <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
 Our typographic scale is designed for legibility and cinematic impact. We blend geometric sans-serifs for headings with precise monospace fonts for technical data.
 </p>
 </section>

 {/* Font Families */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Font Families</h2>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
 {[
 { title: "Display", font: "font-display", tag: "Aa", preview: "Geist Sans / Inter", desc: "Geometric sans-serif for large headers, hero sections, and cinematic impact.", cls: 'className="font-display"', id: "typo-font-1" },
 { title: "Body", font: "font-body-md", tag: "Aa", preview: "Inter / System UI", desc: "Clean sans-serif for paragraphs, descriptions, and general body copy.", cls: 'className="font-body-md"', id: "typo-font-2" },
 { title: "Monospace", font: "font-mono", tag: "{ }", preview: "JetBrains Mono", desc: "Monospace for code snippets, version numbers, tags, and technical labels.", cls: 'className="font-mono uppercase tracking-widest"', id: "typo-font-3" },
 ].map((f) => (
 <div key={f.id} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-8 rounded-xl">
 <div className={"text-5xl mb-4 " + f.font + " text-foreground"}>{f.tag}</div>
 <h3 className={"text-xl text-foreground mb-2 " + f.font}>{f.title}</h3>
 <p className="text-xs text-muted-foreground font-mono mb-1">{f.preview}</p>
 <p className="text-muted-foreground text-sm mb-6">{f.desc}</p>
 <div className="p-3 bg-foreground/5 rounded border border-foreground/10 font-mono text-[11px] text-muted-foreground flex justify-between items-center">
 <span>{f.cls}</span>
 <button onClick={() => copyText(f.cls, f.id)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId === f.id ? <Check size={14} /> : <Copy size={14} />}
 </button>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Heading Scale */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Heading Scale</h2>
 <p className="text-muted-foreground text-sm -mt-4">Use <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">{'<Heading variant="h1" />'}</code> or apply the classes directly.</p>
 <div className="space-y-4">
 {[
 { level: "h1", text: "Heading 1", cls: "scroll-m-20 text-4xl font-extrabold lg:text-5xl", size: "4xl / 5xl", weight: "Extra Bold", use: "Page titles, hero headlines" },
 { level: "h2", text: "Heading 2", cls: "scroll-m-20 text-3xl font-semibold pb-2 border-b", size: "3xl", weight: "Semi Bold", use: "Section headers" },
 { level: "h3", text: "Heading 3", cls: "scroll-m-20 text-2xl font-semibold", size: "2xl", weight: "Semi Bold", use: "Sub-section headers" },
 { level: "h4", text: "Heading 4", cls: "scroll-m-20 text-xl font-semibold", size: "xl", weight: "Semi Bold", use: "Card titles, group headers" },
 { level: "h5", text: "Heading 5", cls: "text-lg font-semibold", size: "lg", weight: "Semi Bold", use: "Minor headings" },
 { level: "h6", text: "Heading 6", cls: "text-base font-semibold", size: "base", weight: "Semi Bold", use: "Small labels" },
 ].map((h, i) => (
 <div key={h.level} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl">
 <div className="flex items-start justify-between gap-4 mb-3">
 <span className={"font-display " + h.cls + " text-foreground"}>{h.text}</span>
 <Badge variant="secondary" className="shrink-0 text-[10px]">{h.level}</Badge>
 </div>
 <div className="flex flex-wrap gap-4 text-xs text-muted-foreground font-mono mb-4">
 <span>Size: {h.size}</span>
 <span>Weight: {h.weight}</span>
 <span>{h.use}</span>
 </div>
 <div className="p-3 bg-foreground/5 rounded border border-foreground/10 font-mono text-[11px] text-muted-foreground flex justify-between items-center">
 <span>{h.cls}</span>
 <button onClick={() => copyText(h.cls, "typo-h-" + i)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId === "typo-h-" + i ? <Check size={14} /> : <Copy size={14} />}
 </button>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Text Variants */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Text Variants</h2>
 <p className="text-muted-foreground text-sm -mt-4">Use <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">{'<Text variant="lead" />'}</code> or apply the classes directly.</p>
 <div className="space-y-4">
 {[
 { label: "Lead", text: "A lead paragraph introduces content with authority — slightly larger and softer.", cls: "text-xl text-muted-foreground", desc: "Opening paragraphs, summaries" },
 { label: "Default", text: "The standard body text for readability across all surfaces and contexts.", cls: "leading-7 [&:not(:first-child)]:mt-6", desc: "Body copy, descriptions" },
 { label: "Large", text: "Large text adds emphasis without the weight of a heading.", cls: "text-lg font-semibold", desc: "Highlighted content" },
 { label: "Small", text: "Small print for auxiliary information and secondary metadata.", cls: "text-sm font-medium leading-none", desc: "Footnotes, timestamps" },
 { label: "Muted", text: "Muted text recedes into the background for less prominent information.", cls: "text-sm text-muted-foreground", desc: "Captions, secondary info" },
 { label: "Blockquote", text: "A block quotation pulls quoted content into focus with visual distinction.", cls: "border-l-2 pl-6 italic", desc: "Quotes, callouts" },
 ].map((t, i) => (
 <div key={t.label} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-6 rounded-xl">
 <div className="mb-3">
 <Badge variant="secondary" className="text-[10px] mb-3">{t.label}</Badge>
 {t.label === "Blockquote" ? (
 <blockquote className={t.cls + " text-foreground"}>{t.text}</blockquote>
 ) : (
 <p className={t.cls + " text-foreground"}>{t.text}</p>
 )}
 </div>
 <p className="text-xs text-muted-foreground mb-4">{t.desc}</p>
 <div className="p-3 bg-foreground/5 rounded border border-foreground/10 font-mono text-[11px] text-muted-foreground flex justify-between items-center">
 <span>{t.cls}</span>
 <button onClick={() => copyText(t.cls, "typo-t-" + i)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId === "typo-t-" + i ? <Check size={14} /> : <Copy size={14} />}
 </button>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Special Elements */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Special Elements</h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 {[
 { title: "Label", preview: <label className="text-sm font-medium leading-none text-foreground">Input Label</label>, cls: "text-sm font-medium leading-none", desc: "Form labels and accessible input annotations." },
 { title: "Code", preview: <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold text-foreground">npm install futureuikit</code>, cls: "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold", desc: "Inline code snippets, terminal commands, and technical terms." },
 ].map((e, i) => (
 <div key={e.title} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-8 rounded-xl">
 <h3 className="font-display text-xl text-foreground mb-4">{e.title}</h3>
 <div className="mb-6">{e.preview}</div>
 <p className="text-muted-foreground text-sm mb-6">{e.desc}</p>
 <div className="p-3 bg-foreground/5 rounded border border-foreground/10 font-mono text-[11px] text-muted-foreground flex justify-between items-center">
 <span>{e.cls}</span>
 <button onClick={() => copyText(e.cls, "typo-e-" + i)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none ml-4">
 {copiedId === "typo-e-" + i ? <Check size={14} /> : <Copy size={14} />}
 </button>
 </div>
 </div>
 ))}
 </div>
 </section>
 </div>
 )}

 {activeTab ==="colors"&& (
 <div className="w-full min-w-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
 <section className="relative space-y-4">
 <Badge variant="outline" spacing="2x" className="font-mono-label text-[11px]">
 <Sparkles size={12} className="mr-1.5" /> Palette
 </Badge>
 <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">Color Palette</h1>
 <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
 A semantic color system built on CSS custom properties. Every token maps to both light and dark values through the <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">:root</code> and <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">.dark</code> class.
 </p>
 </section>

 {/* Semantic Colors */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Semantic Tokens</h2>
 <p className="text-muted-foreground text-sm -mt-4">Each token is defined as an HSL variable and exposed through Tailwind&apos;s <code className="text-primary text-xs font-mono px-1.5 py-0.5 rounded bg-foreground/5">@theme inline</code> block.</p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {[
 { name: "background", var: "--background", cls: "bg-background", hex: "hsl(240 10% 100% / 0 0% 0%)", desc: "Page background — white in light, absolute black in dark" },
 { name: "foreground", var: "--foreground", cls: "text-foreground", hex: "hsl(240 10% 3.9% / 20 6% 90%)", desc: "Primary text — near-black (light) / off-white (dark)" },
 { name: "primary", var: "--primary", cls: "bg-primary text-primary-foreground", hex: "hsl(239 84% 67% / 0 0% 78%)", desc: "Accent — vivid violet (light) / light gray (dark)" },
 { name: "secondary", var: "--secondary", cls: "bg-secondary text-secondary-foreground", hex: "hsl(240 4.8% 95.9% / 258 100% 87%)", desc: "Subtle accent — light gray (light) / lavender (dark)" },
 { name: "muted", var: "--muted", cls: "bg-muted text-muted-foreground", hex: "hsl(240 4.8% 95.9% / 0 0% 8%)", desc: "Muted surface — light gray (light) / near-black (dark)" },
 { name: "muted-foreground", var: "--muted-foreground", cls: "text-muted-foreground", hex: "hsl(240 3.8% 46.1% / 20 5% 65%)", desc: "Subdued text — medium gray (light) / warm gray (dark)" },
 { name: "accent", var: "--accent", cls: "bg-accent text-accent-foreground", hex: "hsl(240 4.8% 95.9% / 0 0% 8%)", desc: "Interactive hover surface" },
 { name: "destructive", var: "--destructive", cls: "bg-destructive text-destructive-foreground", hex: "hsl(0 84.2% 60.2% / 0 62.8% 30.6%)", desc: "Error / danger — red" },
 { name: "border", var: "--border", cls: "border-border", hex: "hsl(240 5.9% 90% / 0 0% 20%)", desc: "Default border — light gray (light) / dark gray (dark)" },
 { name: "input", var: "--input", cls: "border-input", hex: "hsl(240 5.9% 90% / 0 0% 20%)", desc: "Form input border" },
 { name: "ring", var: "--ring", cls: "ring-ring", hex: "hsl(239 84% 67% / 258 90% 66%)", desc: "Focus ring — matches primary" },
 ].map((c) => (
 <div key={c.name} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl flex items-start gap-4">
 <div className={"w-12 h-12 rounded-xl shrink-0 border border-border/50 " + c.cls} />
 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2 mb-1">
 <span className="font-mono text-sm font-bold text-foreground">{c.name}</span>
 <code className="text-[10px] text-muted-foreground font-mono bg-foreground/5 px-1.5 py-0.5 rounded">{c.var}</code>
 </div>
 <div className="flex items-center gap-2">
 <code className="text-[11px] text-primary font-mono">{c.cls}</code>
 <button onClick={() => copyText(c.cls, "color-token-" + c.name)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none">
 {copiedId === "color-token-" + c.name ? <Check size={12} /> : <Copy size={12} />}
 </button>
 </div>
 <p className="text-xs text-muted-foreground mt-1">{c.desc}</p>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* Light vs Dark */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Light vs Dark Values</h2>
 <p className="text-muted-foreground text-sm -mt-4">The same variable name resolves to different HSL values depending on the active theme.</p>
 <div className="overflow-x-auto">
 <table className="w-full text-left font-mono text-xs border-collapse">
 <thead>
 <tr className="border-b border-foreground/10">
 <th className="py-3 pr-4 text-foreground font-bold">Variable</th>
 <th className="py-3 pr-4 text-amber-600 font-medium">Light (:root)</th>
 <th className="py-3 pr-4 text-zinc-600 dark:text-zinc-400 font-medium">Dark (.dark)</th>
 <th className="py-3 pr-4 text-muted-foreground font-medium">Role</th>
 </tr>
 </thead>
 <tbody className="text-muted-foreground">
 {[
 { var: "--background", light: "240 10% 100%", dark: "0 0% 0%", role: "Page background" },
 { var: "--foreground", light: "240 10% 3.9%", dark: "20 6% 90%", role: "Primary text" },
 { var: "--primary", light: "239 84% 60%", dark: "0 0% 78%", role: "Accent" },
 { var: "--secondary", light: "258 84% 58%", dark: "258 100% 87%", role: "Subtle accent" },
 { var: "--muted", light: "240 4.8% 95.9%", dark: "0 0% 8%", role: "Muted surface" },
 { var: "--muted-foreground", light: "240 3.8% 46.1%", dark: "20 5% 65%", role: "Subdued text" },
 { var: "--accent", light: "240 4.8% 95.9%", dark: "0 0% 8%", role: "Hover surface" },
 { var: "--destructive", light: "0 84.2% 60.2%", dark: "0 62.8% 30.6%", role: "Error" },
 { var: "--border", light: "240 5.9% 90%", dark: "0 0% 20%", role: "Border" },
 { var: "--ring", light: "239 84% 60%", dark: "258 90% 66%", role: "Focus ring" },
 ].map((row, i) => (
 <tr key={row.var} className={"border-b border-foreground/5 " + (i % 2 === 0 ? "bg-foreground/1" : "")}>
 <td className="py-2.5 pr-4 text-foreground font-medium">{row.var}</td>
 <td className="py-2.5 pr-4 text-amber-600/80">{row.light}</td>
 <td className="py-2.5 pr-4 text-zinc-600 dark:text-zinc-400/80">{row.dark}</td>
 <td className="py-2.5 text-muted-foreground">{row.role}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </section>

 {/* Usage Patterns */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Usage Patterns</h2>
 <p className="text-muted-foreground text-sm -mt-4">Apply colors to different CSS properties using the Tailwind utility pattern.</p>
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
 {[
 { pattern: "bg-{token}", eg: "bg-background", desc: "Background fill" },
 { pattern: "text-{token}", eg: "text-foreground", desc: "Text color" },
 { pattern: "border-{token}", eg: "border-border", desc: "Border color" },
 { pattern: "ring-{token}", eg: "ring-ring", desc: "Focus ring" },
 ].map((p) => (
 <div key={p.pattern} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl">
 <code className="text-sm text-primary font-mono font-bold">{p.pattern}</code>
 <div className="mt-2 font-mono text-xs text-foreground">{p.eg}</div>
 <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
 </div>
 ))}
 </div>
 </section>

 {/* Opacity Modifiers */}
 <section className="space-y-6">
 <h2 className="font-display text-2xl text-foreground">Opacity Modifiers</h2>
 <p className="text-muted-foreground text-sm -mt-4">Append a slash and percentage to any color utility for opacity control.</p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {[
 { eg: "bg-background/50", desc: "50% opaque background" },
 { eg: "text-foreground/80", desc: "80% opaque text" },
 { eg: "border-border/20", desc: "20% opaque border" },
 { eg: "bg-primary/10", desc: "10% opaque primary as a tint" },
 ].map((o) => (
 <div key={o.eg} className="bg-foreground/3 backdrop-blur-2xl border border-foreground/10 p-5 rounded-xl flex items-center gap-4">
 <div className={"w-10 h-10 rounded-lg border border-border/30 shrink-0 " + o.eg} />
 <div>
 <code className="text-xs text-primary font-mono">{o.eg}</code>
 <p className="text-xs text-muted-foreground mt-0.5">{o.desc}</p>
 </div>
 </div>
 ))}
 </div>
 </section>
 </div>
 )}

  {activeTab ==="components"&& (
  <div className="w-full min-w-0 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
  {/* Hero Section */}
  <section className="space-y-4">
  <div className="flex flex-wrap items-center gap-2">
  <Badge variant="outline" color="default" shape="rounded" spacing="2x" className="font-mono-label text-[11px]">
  v{PACKAGE_VERSION} Stable
  </Badge>
  <Badge variant="secondary" color="default" shape="rounded" spacing="2x" className="font-mono-label text-[11px]">
  TypeScript Native
  </Badge>
  </div>
  <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground">
  Components Library
  </h1>
  <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
 Explore a curated ecosystem of animated primitives, layout blocks, forms, and 3D modules—fully themeable, zero runtime lock-in, and ready to drop into your Next.js or React app.
 </p>
 </section>

  {/* Quick Start */}
  <section>
 <Card variant="outline" color="default" theme="default" shape="default" spacing="4x" className="bg-card/60">
 <CardHeader className="p-4 sm:p-5 pb-3 gap-1">
 <div className="flex items-center justify-between gap-2">
 <CardTitle className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
 <Terminal className="size-4 text-muted-foreground" />
 <span>Quick Installation</span>
 </CardTitle>
 <span className="font-mono-label text-xs text-muted-foreground">CLI</span>
 </div>
 <CardDescription className="text-xs sm:text-sm text-foreground/70">
 Initialize Future UI tokens once, then install any component by slug.
 </CardDescription>
 </CardHeader>
 <CardContent className="p-4 sm:p-5 pt-0">
 <div className="font-mono-label bg-muted/40 px-4 py-3 rounded-lg border border-border/60 flex items-center justify-between gap-3 overflow-x-auto">
 <code className="text-sm text-foreground whitespace-nowrap">
 <span className="text-muted-foreground mr-2">$</span>npx futureuikit init
 </code>
 <Button
 type="button"
 variant="ghost"
 size="sm"
 onClick={() => copyText("npx futureuikit init","comp-init")}
 aria-label="Copy init command"
 className="shrink-0 h-8 w-8 p-0"
 >
 {copiedId ==="comp-init"? <Check size={16} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={16} />}
 </Button>
 </div>
 </CardContent>
 </Card>
 </section>

  {/* Component List */}
 <section className="space-y-6">
 <div className="space-y-4 border-b border-border/60 pb-6">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <div className="flex flex-wrap items-center gap-2.5 min-w-0">
 <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground tracking-[-0.02em] capitalize">
 {selectedCategory ? selectedCategory :"Core Primitives"}
 </h2>
 {selectedCategory && (
 <Link
 href="/components?tab=components"
 className="text-xs font-medium text-muted-foreground hover:text-foreground underline underline-offset-4"
 >
 Clear filter
 </Link>
 )}
 </div>
 <Badge variant="secondary" color="default" spacing="2x" className="font-mono-label text-xs shrink-0">
 {displayedComponents.length} {displayedComponents.length === 1 ? "item" : "items"}
 </Badge>
 </div>

 <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
 <p className="text-sm sm:text-[15px] text-foreground/75 leading-relaxed min-w-0">The atomic building blocks of the Future UI ecosystem. Refined for performance, accessibility, and cross-component consistency.</p>
 
 <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
 <div className="relative group flex-1 sm:w-72 min-w-0">
 <Search
 variant="standard"
 placeholder="Search components..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 clearable
 fullWidth
 className="bg-card/80 hover:bg-card border-border/70 rounded-xl"
 />
 <div className="absolute right-2.5 inset-y-0 hidden sm:flex items-center pointer-events-none">
 <KbdGroup keys={["⌘", "K"]} size="sm" />
 </div>
 </div>

 <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-xl border border-border/60 shrink-0 self-start sm:self-auto">
 <button 
 type="button"
 onClick={() => handleViewModeChange("list")}
 aria-pressed={viewMode === "list"}
 className={cn("inline-flex items-center justify-center h-8 px-2.5 rounded-lg transition-colors", viewMode ==="list"?"bg-foreground text-background":"text-muted-foreground hover:text-foreground hover:bg-background/60")}
 title="List View"
 aria-label="List View"
 >
 <List size={16} />
 </button>
 <button 
 type="button"
 onClick={() => handleViewModeChange("grid")}
 aria-pressed={viewMode === "grid"}
 className={cn("inline-flex items-center justify-center h-8 px-2.5 rounded-lg transition-colors", viewMode ==="grid"?"bg-foreground text-background":"text-muted-foreground hover:text-foreground hover:bg-background/60")}
 title="Grid View"
 aria-label="Grid View"
 >
 <Grid size={16} />
 </button>
 <button 
 type="button"
 onClick={() => handleViewModeChange("links")}
 aria-pressed={viewMode === "links"}
 className={cn("inline-flex items-center justify-center h-8 px-2.5 rounded-lg transition-colors", viewMode ==="links"?"bg-foreground text-background":"text-muted-foreground hover:text-foreground hover:bg-background/60")}
 title="Links View"
 aria-label="Links View"
 >
 <LinkIcon size={16} />
 </button>
 </div>
 </div>
 </div>
 </div>

 {/* Mobile/Tablet Category Filter Bar (shown when sidebar is hidden below lg) */}
 <div className="lg:hidden w-full max-w-full min-w-0 overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
 <div className="flex items-center flex-nowrap gap-2 w-max py-0.5">
 <Link
 href="/components?tab=components"
 className={cn(
 "inline-flex items-center shrink-0 whitespace-nowrap h-8 px-3 rounded-full text-xs font-medium border transition-colors",
 !selectedCategory
 ? "bg-foreground text-background border-foreground"
 : "bg-background text-foreground/75 border-border/70 hover:border-foreground/40"
 )}
 >
 All
 </Link>
 {availableCategories.map((cat) => {
 const active = selectedCategory === cat.type;
 return (
 <Link
 key={cat.type}
 href={`/components?tab=components&category=${encodeURIComponent(cat.type)}`}
 className={cn(
 "inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap h-8 px-3 rounded-full text-xs font-medium border transition-colors",
 active
 ? "bg-foreground text-background border-foreground"
 : "bg-background text-foreground/75 border-border/70 hover:border-foreground/40"
 )}
 >
 <span>{cat.type}</span>
 <span className={cn("font-mono-label text-[10px]", active ? "opacity-80" : "text-muted-foreground")}>
 {cat.count}
 </span>
 </Link>
 );
 })}
 </div>
 </div>

 {/* Display Components Based on View Mode */}
 {mounted && (
 <>
 {viewMode ==="list"&& (
 <div className="space-y-3">
 {displayedComponents.map((item, idx) => {
 const isPremium = isPremiumSlug(item.slug);
 return (
 <Link 
 key={idx}
 href={`/components/${item.slug}`}
 className="block border p-4 sm:p-5 rounded-xl transition-colors cursor-pointer group bg-card/60 border-border/70 hover:border-foreground/40"
 >
 <div className="flex items-center justify-between gap-4">
 <div className="min-w-0 flex-1 space-y-1">
 <div className="flex flex-wrap items-center gap-2">
 <h4 className="font-display text-base sm:text-lg text-foreground font-semibold tracking-tight leading-snug">{item.title}</h4>
 {isPremium && (
 <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold border rounded tracking-widest uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40 shrink-0">
 <Crown size={11} /> PRO
 </span>
 )}
 {item.isNew && (
 <span className="px-2 py-0.5 text-[10px] font-mono font-bold border rounded tracking-widest uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shrink-0">
 NEW
 </span>
 )}
 </div>
 <p className="text-foreground/75 text-sm leading-relaxed line-clamp-1">{getShortPreview(item.description, 110)}</p>
 </div>
 <ArrowRight className="w-4 h-4 transition-transform shrink-0 group-hover:translate-x-1 text-muted-foreground group-hover:text-foreground"/>
 </div>
 </Link>
 );
 })}
 </div>
 )}

 {viewMode ==="grid"&& (
 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
 {displayedComponents.map((item, idx) => {
 const isPremium = isPremiumSlug(item.slug);
 return (
 <Link 
 key={idx}
 href={`/components/${item.slug}`}
 className="flex flex-col justify-between gap-4 border p-5 rounded-xl transition-colors cursor-pointer group h-full min-w-0 bg-card/60 border-border/70 hover:border-foreground/40"
 >
 <div className="space-y-2.5">
 <div className="flex items-center justify-between gap-2 min-h-5">
 <span className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
 {item.type}
 </span>
 {(isPremium || item.isNew) && (
 <div className="flex items-center gap-1.5 shrink-0">
 {isPremium && (
 <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold border rounded tracking-widest uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40">
 <Crown size={11} /> PRO
 </span>
 )}
 {item.isNew && (
 <span className="px-2 py-0.5 text-[10px] font-mono font-bold border rounded tracking-widest uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
 NEW
 </span>
 )}
 </div>
 )}
 </div>
 <h4 className="font-display text-base sm:text-lg text-foreground font-semibold tracking-tight leading-snug">{item.title}</h4>
 <p className="text-foreground/75 text-sm leading-relaxed line-clamp-2">{getShortPreview(item.description, 95)}</p>
 </div>
 <div className="flex justify-end">
 <ArrowRight className="w-4 h-4 transition-transform shrink-0 group-hover:translate-x-1 text-muted-foreground group-hover:text-foreground"/>
 </div>
 </Link>
 );
 })}
 </div>
 )}

 {viewMode ==="links"&& (
 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-2.5">
 {displayedComponents.map((item, idx) => {
 const isPremium = isPremiumSlug(item.slug);
 return (
 <Link 
 key={idx}
 href={`/components/${item.slug}`}
 className="group block min-w-0"
 >
 <div className="flex items-center justify-between py-2.5 border-b transition-colors gap-3 border-border/50 group-hover:border-foreground/40">
 <span className="text-sm font-medium group-hover:translate-x-0.5 transition-transform flex items-center gap-2 min-w-0 text-foreground/80 group-hover:text-foreground">
 <span className="truncate">{item.title}</span>
 {isPremium && (
 <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono font-bold border rounded tracking-widest uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40 shrink-0">
 <Crown size={9} /> PRO
 </span>
 )}
 {item.isNew && (
 <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold border rounded tracking-widest uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 shrink-0">
 NEW
 </span>
 )}
 <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-foreground shrink-0"/>
 </span>
 <span className="font-mono-label text-[11px] uppercase font-medium transition-colors whitespace-nowrap shrink-0 text-muted-foreground group-hover:text-foreground/80">
 {item.type}
 </span>
 </div>
 </Link>
 );
 })}
 </div>
 )}

 {displayedComponents.length === 0 && (
 <div className="py-16 text-center border rounded-2xl border-dashed border-border/70 bg-muted/15">
 <p className="text-muted-foreground text-sm font-medium">No components found matching your filter.</p>
 </div>
 )}
 </>
 )}
 </section>
  </div>
  )}
  </div>
  </div>
  );
}
