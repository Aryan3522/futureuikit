import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GlassPanel } from "@/components/ui/glass-panel";
import {
  BookOpen,
  Terminal,
  ShieldCheck,
  Zap,
  Package,
  Cpu,
  CheckCircle2,
  Palette,
  Layers,
} from "lucide-react";
import { CodeBlock } from "@/components/shared/codeBlock";
import { getRegistryStats } from "@/lib/registry-stats";
import { PACKAGE_VERSION, SITE_NAME, SITE_URL } from "@/lib/site-config";

const stats = getRegistryStats();

const NAMED_COLORS = [
  { key: "default", note: "Black & White (Default)", dot: "bg-foreground border border-border" },
  { key: "blue", note: "Blue", dot: "bg-blue-600" },
  { key: "emerald", note: "Emerald", dot: "bg-emerald-500" },
  { key: "rose", note: "Rose", dot: "bg-rose-500" },
  { key: "amber", note: "Amber", dot: "bg-amber-500" },
  { key: "violet", note: "Violet", dot: "bg-violet-600" },
  { key: "indigo", note: "Indigo", dot: "bg-indigo-600" },
  { key: "sky", note: "Sky", dot: "bg-sky-500" },
  { key: "slate", note: "Slate", dot: "bg-slate-600" },
  { key: "orange", note: "Orange", dot: "bg-orange-500" },
] as const;

export const metadata: Metadata = {
  title: "Documentation",
  description: `Beginner-friendly setup guide for Future UI v${PACKAGE_VERSION} — ${stats.registryCount} free registry components, ${stats.iconsCount}+ animated icons, and ${stats.colorThemesCount} named color keys for React 19, Next.js, and Tailwind CSS 4.`,
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    type: "article",
    url: `${SITE_URL}/docs`,
    siteName: SITE_NAME,
    title: `Documentation | ${SITE_NAME}`,
    description: `Step-by-step installation, named color keys, and usage guide for Future UI's ${stats.totalLibraryCount}+ React 19 & Tailwind CSS 4 components.`,
    images: ["/og-image.png"],
  },
};

interface DocSectionProps {
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children: React.ReactNode;
}

const DocSection: React.FC<DocSectionProps> = ({ title, icon: Icon, children }) => (
  <GlassPanel variant="heavy" className="p-8 md:p-10 mb-8 relative overflow-hidden group">
    <div className="absolute -right-20 -top-20 w-64 h-64 bg-secondary/5 rounded-full blur-3xl group-hover:bg-secondary/10 transition-all duration-1000 pointer-events-none"></div>
    <div className="flex items-center gap-4 mb-8 pb-6 border-b border-border relative z-10">
      <div className="p-3 rounded-xl glass-mantle text-primary border border-border">
        <Icon size={24} />
      </div>
      <h2 className="font-display text-2xl md:text-3xl font-light">{title}</h2>
    </div>
    <div className="space-y-6 text-muted-foreground leading-relaxed relative z-10">
      {children}
    </div>
  </GlassPanel>
);

export default function DocsPage() {
  return (
    <div className="w-full relative selection:bg-primary/30">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] max-w-200 max-h-200 bg-secondary/10 rounded-full blur-[150px] opacity-40 dark:mix-blend-screen pointer-events-none" />

      <main className="w-full relative z-10">
        {/* Header */}
        <div className="mb-16 text-center md:text-left flex flex-col items-center md:items-start">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-muted/60 font-mono-label text-[10px] text-foreground/75 mb-6 uppercase tracking-[0.2em]">
            <BookOpen size={12} className="text-primary" /> Beginner-Friendly Docs · v{PACKAGE_VERSION}
          </div>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.05] luminous-text mb-6">
            FUTURE UI <br className="hidden md:block" /> <span className="text-primary">SYSTEM.</span>
          </h1>
          <p className="font-display text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Everything you need to start building modern, animated React &amp; Next.js interfaces from scratch. {stats.registryCount} free CLI components, {stats.iconsCount}+ animated icons, and {stats.colorThemesCount} named color keys that work the same way everywhere.
          </p>
        </div>

        {/* Introduction */}
        <DocSection title="How Future UI Works (Plain & Simple)" icon={Zap}>
          <p>
            Future UI is designed so even a beginner can go from an empty project to a polished interface in minutes. Everything follows three simple principles:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">1. Full Code Ownership</div>
              <p className="text-sm text-muted-foreground">
                You don&apos;t install a heavy UI package. Our CLI copies clean <code className="px-1 py-0.5 rounded bg-muted text-foreground font-mono text-xs">.tsx</code> files directly into your <code className="px-1 py-0.5 rounded bg-muted text-foreground font-mono text-xs">src/components/ui</code> folder so you own and can edit every line.
              </p>
            </div>
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">2. Built-in Motion &amp; Dark Mode</div>
              <p className="text-sm text-muted-foreground">
                Every interactive component comes with smooth Framer Motion animations, Tailwind CSS 4 styling, and dark/light mode out of the box.
              </p>
            </div>
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">3. Shared Props Everywhere</div>
              <p className="text-sm text-muted-foreground">
                Instead of memorizing different CSS classes for every button or card, components share easy props: <code className="px-1 py-0.5 rounded bg-muted text-foreground font-mono text-xs">variant</code>, <code className="px-1 py-0.5 rounded bg-muted text-foreground font-mono text-xs">color</code>, <code className="px-1 py-0.5 rounded bg-muted text-foreground font-mono text-xs">shape</code>, and <code className="px-1 py-0.5 rounded bg-muted text-foreground font-mono text-xs">spacing</code>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {[
              `${stats.registryCount} free CLI components + ${stats.iconsCount}+ animated icons`,
              `${stats.colorThemesCount} named color keys on every UI component`,
              "Same clean props across buttons, cards, forms & overlays",
              "Full page sections ready to paste (navbar, pricing, FAQ, footer)",
              "Smooth Framer Motion physics & Radix UI accessibility",
              "Zero runtime lock-in — your source code lives in your project",
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-xl glass-mantle border border-border hover:border-primary/30 transition-colors">
                <CheckCircle2 size={16} className="text-emerald-600 dark:text-[#00ffcc] shrink-0" />
                <span className="text-sm font-display tracking-wide">{feature}</span>
              </div>
            ))}
          </div>
        </DocSection>

        {/* Prerequisites */}
        <DocSection title="Before You Start (Checklist)" icon={Layers}>
          <p className="text-sm">
            Make sure your app already has these three things ready (a standard Next.js + Tailwind project already comes with them):
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <li className="p-4 rounded-xl border border-border bg-muted/20">
              <div className="font-semibold text-foreground mb-1">1. Node.js 18 or newer</div>
              <p className="text-xs text-muted-foreground">Required so the <code className="font-mono text-foreground">npx futureuikit</code> terminal tool can download files.</p>
            </li>
            <li className="p-4 rounded-xl border border-border bg-muted/20">
              <div className="font-semibold text-foreground mb-1">2. React 19 / Next.js</div>
              <p className="text-xs text-muted-foreground">Works great with Next.js App Router, Pages Router, or React + Vite.</p>
            </li>
            <li className="p-4 rounded-xl border border-border bg-muted/20">
              <div className="font-semibold text-foreground mb-1">3. Tailwind CSS 4</div>
              <p className="text-xs text-muted-foreground">All styles, colors, and light/dark themes use standard Tailwind classes.</p>
            </li>
          </ul>
        </DocSection>

        {/* Installation */}
        <DocSection title="Step-by-Step Setup & Installation" icon={Terminal}>
          <p>
            You can add Future UI to your project in under two minutes using the CLI. Just follow these 3 steps in your project&apos;s terminal:
          </p>

          <h3 className="font-display text-xl text-foreground mt-8 mb-2">Step 1: Prepare your project (Run once)</h3>
          <p className="text-sm mb-3">
            Run <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-xs text-foreground">init</code> inside your project folder. It automatically detects your setup (<code className="font-mono text-xs text-foreground">src/</code> or root), adds the <code className="font-mono text-xs text-foreground">cn()</code> helper in <code className="font-mono text-xs text-foreground">lib/utils.ts</code>, and adds Future UI&apos;s color variables to <code className="font-mono text-xs text-foreground">globals.css</code>:
          </p>
          <CodeBlock code="npx futureuikit init" />

          <h3 className="font-display text-xl text-foreground mt-8 mb-2">Step 2: See what components are available (Optional)</h3>
          <p className="text-sm mb-3">
            Want to see all {stats.registryCount} free component names right in your terminal? Run:
          </p>
          <CodeBlock code="npx futureuikit list" />

          <h3 className="font-display text-xl text-foreground mt-8 mb-2">Step 3: Add any component by its name (slug)</h3>
          <p className="text-sm mb-3">
            Pick a component from the <Link href="/components" className="text-primary underline underline-offset-4">Components Gallery</Link> and run <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-xs text-foreground">add</code>. The CLI copies the file into your project and automatically installs any npm packages it needs (like <code className="font-mono text-xs text-foreground">framer-motion</code>). For example, to install <code className="font-mono text-xs text-foreground">primary</code> (Primary Button):
          </p>
          <CodeBlock code="npx futureuikit add primary" />

          <div className="mt-8 p-5 rounded-xl bg-secondary/5 border border-secondary/20 flex flex-col sm:flex-row gap-4 items-start">
            <div className="p-2 rounded-lg bg-secondary/10 shrink-0">
              <Package size={20} className="text-secondary" />
            </div>
            <div>
              <h4 className="font-display text-lg text-secondary mb-2">Prefer Manual Copy &amp; Paste?</h4>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every component page has a <span className="text-foreground font-medium">Code</span> tab next to its live preview. You can copy the exact <code className="font-mono text-xs text-foreground">.tsx</code> source code and paste it directly into your project whenever you don&apos;t want to use the CLI.
              </p>
            </div>
          </div>
        </DocSection>

        {/* Customization & Named Keys */}
        <DocSection title="Named Color Keys & Simple Props" icon={Palette}>
          <p>
            Future UI components use <strong className="text-foreground font-medium">10 named color keys</strong> and predictable styling props so you never have to guess CSS class names.
          </p>

          <div>
            <h3 className="font-display text-xl text-foreground mt-4 mb-3">1. The 10 Named Color Keys</h3>
            <p className="text-sm mb-4">
              Pass any of these exact lowercase names to the <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-xs text-foreground">color</code> prop. If you omit <code className="font-mono text-xs text-foreground">color</code>, it automatically uses <code className="font-mono text-xs text-foreground">&quot;default&quot;</code> (clean Black &amp; White for light and dark mode):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {NAMED_COLORS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-border bg-muted/20"
                >
                  <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${item.dot}`} />
                  <div className="min-w-0">
                    <code className="block font-mono text-xs text-foreground font-semibold truncate">
                      &quot;{item.key}&quot;
                    </code>
                    <span className="block text-[11px] text-muted-foreground truncate">
                      {item.note}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-xl text-foreground mt-8 mb-3">2. Shared Style Props</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="p-3.5 rounded-xl border border-border bg-muted/20">
                <code className="font-mono text-xs text-primary font-semibold">variant</code>
                <p className="text-xs text-muted-foreground mt-1">
                  Changes the look—typically <code className="text-foreground">&quot;solid&quot;</code>, <code className="text-foreground">&quot;outline&quot;</code>, <code className="text-foreground">&quot;ghost&quot;</code>, or <code className="text-foreground">&quot;link&quot;</code> (or <code className="text-foreground">&quot;primary&quot;</code> / <code className="text-foreground">&quot;secondary&quot;</code> on <code className="text-foreground">PrimaryButton</code>).
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-border bg-muted/20">
                <code className="font-mono text-xs text-primary font-semibold">shape</code>
                <p className="text-xs text-muted-foreground mt-1">
                  Controls corner roundness: <code className="text-foreground">&quot;default&quot;</code>, <code className="text-foreground">&quot;square&quot;</code>, <code className="text-foreground">&quot;rounded&quot;</code>, or <code className="text-foreground">&quot;sharp&quot;</code>.
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-border bg-muted/20">
                <code className="font-mono text-xs text-primary font-semibold">spacing</code>
                <p className="text-xs text-muted-foreground mt-1">
                  Adjusts inner padding &amp; scale: <code className="text-foreground">&quot;default&quot;</code>, <code className="text-foreground">&quot;2x&quot;</code>, <code className="text-foreground">&quot;4x&quot;</code>, <code className="text-foreground">&quot;6x&quot;</code>, or <code className="text-foreground">&quot;8x&quot;</code>.
                </p>
              </div>
            </div>
          </div>

          <h3 className="font-display text-xl text-foreground mt-8 mb-3">Using Variants &amp; Named Colors</h3>
          <p className="text-sm mb-4">Pass <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">variant</code>, <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">color</code>, and <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">shape</code> props directly on any component:</p>
          <CodeBlock
            language="tsx"
            code={`<Button variant="solid" color="indigo">Indigo Action</Button>
<Button variant="outline" color="emerald">Emerald Outline</Button>
<PrimaryButton variant="primary" color="violet" shape="rounded">Violet Primary</PrimaryButton>`}
          />

          <h3 className="font-display text-xl text-foreground mt-8 mb-3">Want a Custom Hex or RGB Color?</h3>
          <p className="text-sm mb-4">
            Because you own the component code, you can also pass any Tailwind utility classes via <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">className</code> to override colors or styles. Special effects like <code className="font-mono text-[11px] text-foreground">BasicLoader</code>, <code className="font-mono text-[11px] text-foreground">GlowyButton</code>, and <code className="font-mono text-[11px] text-foreground">Highlighter</code> also accept a <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">customColor</code> prop for hex/RGB strings:
          </p>
          <CodeBlock
            language="tsx"
            code={`<PrimaryButton className="bg-[#6366f1] text-white hover:bg-[#4f46e5]">Custom Hex</PrimaryButton>
<BasicLoader color="emerald" customColor="rgb(16, 185, 129)" />`}
          />
        </DocSection>

        {/* Animated Icons */}
        <DocSection title="Animated Icons (futureuikit/icons)" icon={Cpu}>
          <p className="text-sm">
            Want our {stats.iconsCount}+ animated SVG icons in your project? Install the package once and import any icon just like <code className="font-mono text-xs text-foreground">lucide-react</code>:
          </p>
          <CodeBlock code="npm install futureuikit" />
          <CodeBlock
            language="tsx"
            code={`import { GithubIcon } from "futureuikit/icons";

export function SocialLink() {
  return <GithubIcon size={20} />;
}`}
          />
        </DocSection>

        {/* Feedback & Toasts */}
        <DocSection title="Feedback & Toasts (Popup Alerts)" icon={Zap}>
          <p>
            Future UI includes a toast notification system built with Radix UI and Framer Motion.
            It takes two quick steps to enable popup notifications across your entire app:
          </p>

          <h3 className="font-display text-xl text-foreground mt-8 mb-3">1. Install &amp; Place &lt;Toaster /&gt; in your Root Layout</h3>
          <p className="text-sm mb-4">First run <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">npx futureuikit add toast</code>, then put <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">&lt;Toaster /&gt;</code> once inside your root <code className="font-mono text-[11px] text-foreground">app/layout.tsx</code> so popups can appear on every page:</p>
          <CodeBlock
            language="tsx"
            code={`// app/layout.tsx
import { Toaster } from "@/components/internal/toaster";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}`}
          />

          <h3 className="font-display text-xl text-foreground mt-8 mb-3">2. Trigger a Toast from any Button or Action</h3>
          <p className="text-sm mb-4">Call <code className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[11px] text-foreground">useToast()</code> inside any client component to show a notification:</p>
          <CodeBlock
            language="tsx"
            code={`import { useToast } from "@/hooks/use-toast";

export default function MyComponent() {
  const { toast } = useToast();

  return (
    <button
      onClick={() => {
        toast({
          title: "Success!",
          description: "Your changes have been saved.",
          position: "bottom-right",
        });
      }}
    >
      Show Toast
    </button>
  );
}`}
          />
        </DocSection>

        {/* License & Privacy */}
        <DocSection title="License & Privacy" icon={ShieldCheck}>
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-emerald-500/5 border border-emerald-500/10 hover:border-emerald-500/20 transition-colors">
              <h4 className="font-mono-label text-[10px] text-emerald-600 dark:text-emerald-400 mb-3 uppercase tracking-widest">Free Core + Affordable Pro</h4>
              <p className="font-display text-xl text-foreground mb-3">
                {stats.registryCount} core components &amp; {stats.iconsCount}+ icons are 100% free (MIT).
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All open-source registry components are released under the MIT License for personal, educational, or commercial projects.
                Flagship paid components are available through affordable monthly and yearly Premium plans.
              </p>
            </div>

            <div className="p-6">
              <h4 className="font-display text-xl text-foreground mb-3">Privacy Policy</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We believe in a &quot;Privacy by Design&quot; philosophy. Future UI does not track you, collect your data,
                or use cookies. When you use the CLI, we only fetch the necessary component code from our public
                registry. Your code stays yours, and your project remains private.
              </p>
            </div>
          </div>
        </DocSection>
      </main>
    </div>
  );
}
