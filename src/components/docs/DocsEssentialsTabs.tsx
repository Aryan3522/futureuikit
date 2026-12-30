"use client";

import React from "react";
import { Bell } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Code } from "@/components/ui/typography";
import { CodeBlock } from "@/components/shared/codeBlock";
import { useToast } from "@/hooks/use-toast";

const CLI_REFERENCE = [
  {
    command: "npx futureuikit init",
    description:
      "Detects src/ or root, creates lib/utils.ts (cn helper), sets the @/* alias, and adds Tailwind CSS 4 theme tokens to globals.css.",
  },
  {
    command: "npx futureuikit list",
    description:
      "Prints every public registry slug, display name, and category in your terminal.",
  },
  {
    command: "npx futureuikit add <slug...>",
    description:
      "Downloads one or multiple components into components/ui/ and installs missing npm dependencies automatically.",
  },
  {
    command: "npx futureuikit add icons",
    description:
      "Prints direct import instructions for the built-in futureuikit/icons package.",
  },
  {
    command: "--token <token>",
    description:
      "Installs a purchased Premium component using your single-use (fui_s_...) or yearly all-access (fui_y_...) token from the dashboard.",
  },
  {
    command: "--force",
    description:
      "Overwrites existing local component files when updating with add.",
  },
  {
    command: "--registry <url>",
    description:
      "Targets a custom or self-hosted registry URL (HTTPS, or HTTP for localhost).",
  },
  {
    command: "FUTURE_UI_REGISTRY_URL",
    description:
      "Environment variable to override the default registry base URL.",
  },
] as const;

const inlineCodeClass =
  "font-mono-label text-[0.85em] font-medium px-1 py-0.5 rounded-md bg-muted/80 text-foreground border border-border/60";

export function DocsCliAndStructureTabs({ registryCount }: { registryCount: number }) {
  return (
    <Tabs defaultValue="cli" variant="underline" size="md">
      <TabsList
        aria-label="CLI and project structure"
        className="flex-wrap gap-x-4 gap-y-1"
      >
        <TabsTrigger value="cli">CLI Commands</TabsTrigger>
        <TabsTrigger value="files">Generated Files</TabsTrigger>
        <TabsTrigger value="api">Registry API</TabsTrigger>
      </TabsList>

      <TabsContent value="cli" className="pt-4">
        {/* Stacked mobile list to prevent horizontal table squeeze */}
        <div className="sm:hidden divide-y divide-border/60 rounded-xl border border-border/60">
          {CLI_REFERENCE.map((row) => (
            <div key={row.command} className="p-4 space-y-2">
              <Code className="inline-block font-mono-label text-[13px] font-medium px-2 py-1 rounded-md bg-muted/80 text-foreground border border-border/60 break-all">
                {row.command}
              </Code>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {row.description}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop / tablet table */}
        <div className="hidden sm:block">
          <Table variant="minimal" size="md" hoverable>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs font-semibold text-foreground/75">
                  Command / Flag
                </TableHead>
                <TableHead className="text-xs font-semibold text-foreground/75">
                  Behavior
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CLI_REFERENCE.map((row) => (
                <TableRow key={row.command}>
                  <TableCell className="whitespace-nowrap align-top py-3.5">
                    <Code className="font-mono-label text-[13px] font-medium px-2 py-1 rounded-md bg-muted/80 text-foreground border border-border/60">
                      {row.command}
                    </Code>
                  </TableCell>
                  <TableCell className="text-sm sm:text-[15px] text-foreground/80 leading-relaxed py-3.5">
                    {row.description}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      <TabsContent value="files" className="pt-3 space-y-4">
        <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
          If your project uses <Code className={inlineCodeClass}>src/</Code>, files are written under{" "}
          <Code className={inlineCodeClass}>src/</Code>; otherwise they go into the project root. CSS tokens live inside{" "}
          <Code className={inlineCodeClass}>{"/* future-ui:start */"}</Code> markers so existing styles stay untouched.
        </p>
        <CodeBlock
          language="text"
          filename="Project Layout"
          className="shadow-none border-border/60"
          code={`my-app/
├── src/                      # (or root if no src/ folder)
│   ├── app/globals.css       # /* future-ui:start */ theme tokens
│   ├── components/
│   │   ├── ui/               # Downloaded Future UI components
│   │   └── internal/         # Support wrappers (e.g. toaster.tsx)
│   ├── hooks/use-toast.ts    # Added if you install 'toast'
│   └── lib/utils.ts          # cn() Tailwind merge helper
└── tsconfig.json             # Ensures "@/*": ["./src/*"]`}
        />
      </TabsContent>

      <TabsContent value="api" className="pt-3 space-y-4">
        <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
          Every public component is exposed as static JSON ({registryCount} free slugs) for self-hosting, internal registries, or developer tools.
        </p>
        <CodeBlock
          language="bash"
          filename="Endpoints & Custom Registry"
          className="shadow-none border-border/60"
          code={`GET /api/registry            # Catalog index, stats & category counts
GET /api/registry/[slug]     # Clean source files & npm dependencies
GET /api/premium/[slug]      # Protected Premium delivery (auth / token required)

# Point CLI to your own mirror:
npx futureuikit add button --registry https://your-domain.com/api/registry

# Install a purchased Premium component:
npx futureuikit add ai-chat --token <your-access-token>`}
        />
      </TabsContent>
    </Tabs>
  );
}

export function DocsIconsAndToastsTabs({ iconsCount }: { iconsCount: number }) {
  const { toast } = useToast();

  return (
    <Tabs defaultValue="icons" variant="underline" size="md">
      <TabsList
        aria-label="Icons and toast setup"
        className="flex-wrap gap-x-4 gap-y-1"
      >
        <TabsTrigger value="icons">Animated Icons ({iconsCount}+)</TabsTrigger>
        <TabsTrigger value="toasts">Toast Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="icons" className="pt-3 space-y-4">
        <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
          Import Framer Motion-animated SVG icons just like{" "}
          <Code className={inlineCodeClass}>lucide-react</Code>. Install the package once and import directly from{" "}
          <Code className={inlineCodeClass}>futureuikit/icons</Code>:
        </p>
        <CodeBlock
          language="bash"
          showHeader={false}
          className="shadow-none border-border/60"
          code="npm install futureuikit framer-motion lucide-react"
        />
        <p className="text-xs text-foreground/65">
          Note: <Code className={inlineCodeClass}>npx futureuikit add icons</Code> also installs{" "}
          <Code className={inlineCodeClass}>framer-motion</Code> and{" "}
          <Code className={inlineCodeClass}>lucide-react</Code> if missing.
        </p>
        <CodeBlock
          language="tsx"
          filename="components/SocialBar.tsx"
          className="shadow-none border-border/60"
          code={`import { GithubIcon, SunIcon } from "futureuikit/icons";

export function SocialBar() {
  return (
    <div className="flex items-center gap-3">
      <GithubIcon size={20} />
      <SunIcon size={20} />
    </div>
  );
}`}
        />
      </TabsContent>

      <TabsContent value="toasts" className="pt-3 space-y-4">
        <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
          Run <Code className={inlineCodeClass}>npx futureuikit add toast</Code>, mount{" "}
          <Code className={inlineCodeClass}>&lt;Toaster /&gt;</Code> once in your root layout, and call{" "}
          <Code className={inlineCodeClass}>useToast()</Code> anywhere:
        </p>
        <CodeBlock
          language="tsx"
          filename="app/layout.tsx & client trigger"
          className="shadow-none border-border/60"
          code={`// 1. app/layout.tsx
import { Toaster } from "@/components/internal/toaster";
// Render <Toaster /> inside <body>

// 2. Any client component
import { useToast } from "@/hooks/use-toast";
const { toast } = useToast();
toast({ title: "Saved!", description: "Your changes are live.", position: "bottom-right" });`}
        />
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() =>
              toast({
                title: "Future UI Toast",
                description: "Triggered live from the documentation page.",
                position: "bottom-right",
              })
            }
          >
            <Bell className="size-4 mr-1.5" />
            Test Live Toast
          </Button>
          <span className="text-sm text-foreground/75">
            Supports 6 screen positions with Framer Motion exit transitions.
          </span>
        </div>
      </TabsContent>
    </Tabs>
  );
}
