"use client";

import React, { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code } from "@/components/ui/typography";
import { CodeBlock } from "@/components/shared/codeBlock";

type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

const PM_COMMANDS: Record<
  PackageManager,
  { init: string; add: string }
> = {
  npm: {
    init: "npx futureuikit init",
    add: "npx futureuikit add button card input",
  },
  pnpm: {
    init: "pnpm dlx futureuikit init",
    add: "pnpm dlx futureuikit add button card input",
  },
  yarn: {
    init: "yarn dlx futureuikit init",
    add: "yarn dlx futureuikit add button card input",
  },
  bun: {
    init: "bunx futureuikit init",
    add: "bunx futureuikit add button card input",
  },
};

const inlineCodeClass =
  "font-mono-label text-[0.85em] font-medium px-1 py-0.5 rounded-md bg-muted/80 text-foreground border border-border/60";

export function DocsQuickStart() {
  const [pm, setPm] = useState<PackageManager>("npm");
  const cmds = PM_COMMANDS[pm];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="font-mono-label text-xs uppercase tracking-wider text-foreground/70">
          Package Manager
        </span>
        <Tabs
          value={pm}
          onValueChange={(v) => setPm(v as PackageManager)}
          variant="solid"
          size="md"
        >
          <TabsList aria-label="Package manager">
            <TabsTrigger value="npm">npm</TabsTrigger>
            <TabsTrigger value="pnpm">pnpm</TabsTrigger>
            <TabsTrigger value="yarn">yarn</TabsTrigger>
            <TabsTrigger value="bun">bun</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ol className="relative border-l border-border/70 pl-4 sm:pl-8 space-y-10 min-w-0">
        <li className="space-y-3 min-w-0">
          <div className="flex items-baseline gap-3">
            <span className="font-mono-label text-xs font-medium text-foreground/60">
              01
            </span>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Initialize theme tokens and utilities
            </h3>
          </div>
          <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
            Run once inside your project. It detects{" "}
            <Code className={inlineCodeClass}>src/</Code> or root, adds{" "}
            <Code className={inlineCodeClass}>cn()</Code> in{" "}
            <Code className={inlineCodeClass}>lib/utils.ts</Code>, configures{" "}
            <Code className={inlineCodeClass}>@/*</Code>, and injects Future UI&apos;s Tailwind CSS 4 variables into{" "}
            <Code className={inlineCodeClass}>globals.css</Code>.
          </p>
          <CodeBlock
            code={cmds.init}
            language="bash"
            showHeader={false}
            className="shadow-none border-border/60"
          />
        </li>

        <li className="space-y-3 min-w-0">
          <div className="flex items-baseline gap-3">
            <span className="font-mono-label text-xs font-medium text-foreground/60">
              02
            </span>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Add any components by slug
            </h3>
          </div>
          <p className="text-[15px] sm:text-base text-foreground/80 leading-7">
            Copies clean <Code className={inlineCodeClass}>.tsx</Code> source files into{" "}
            <Code className={inlineCodeClass}>components/ui/</Code> and automatically installs missing packages like{" "}
            <Code className={inlineCodeClass}>framer-motion</Code>. Prefer manual setup? Copy the code directly from any component&apos;s{" "}
            <strong className="font-semibold text-foreground">Code</strong> tab.
          </p>
          <CodeBlock
            code={cmds.add}
            language="bash"
            showHeader={false}
            className="shadow-none border-border/60"
          />
        </li>

        <li className="space-y-3 min-w-0">
          <div className="flex items-baseline gap-3">
            <span className="font-mono-label text-xs font-medium text-foreground/60">
              03
            </span>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Import and compose with shared props
            </h3>
          </div>
          <CodeBlock
            language="tsx"
            filename="app/page.tsx"
            className="shadow-none border-border/60"
            code={`import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";

export default function Page() {
  return (
    <Card variant="outline" theme="default">
      <CardHeader>
        <CardTitle>Ready in seconds</CardTitle>
        <CardDescription>Full source ownership with one unified design API.</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="solid">Get Started</Button>
      </CardFooter>
    </Card>
  );
}`}
          />
        </li>
      </ol>
    </div>
  );
}
