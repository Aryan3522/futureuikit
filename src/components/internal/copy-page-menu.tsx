"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronDown, Copy, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/site-config";

export function CopyPageMenu({
  slug,
  title,
  description,
  cliCommand,
  importCommand,
  usageExample,
  isPremium,
  className,
}: {
  slug: string;
  title: string;
  description: string;
  cliCommand: string;
  importCommand: string;
  usageExample?: string;
  isPremium: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pageUrl = `${SITE_URL}/components/${slug}`;

  // Never include private premium source code in copied markdown or AI prompts.
  const markdownSummary = [
    `# ${title}`,
    "",
    description,
    "",
    `Docs: ${pageUrl}`,
    "",
    isPremium
      ? "Availability: Future UI Premium component."
      : `## Installation\n\n\`\`\`bash\n${cliCommand}\n\`\`\``,
    "",
    "## Import",
    "",
    "```tsx",
    importCommand,
    "```",
    ...(usageExample
      ? ["", "## Usage Example", "", "```tsx", usageExample.trim(), "```"]
      : []),
  ].join("\n");

  const aiPrompt = encodeURIComponent(
    `Help me use the Future UI "${title}" component (${pageUrl}) in my Next.js + React 19 + Tailwind CSS 4 project. ${
      isPremium
        ? "It is a Future UI Pro component."
        : `Install command: \`${cliCommand}\`.`
    } Import: \`${importCommand}\`.`
  );

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownSummary);
      setCopied(true);
      setOpen(false);
      toast.success("Page markdown copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy page", { description: "Check clipboard permissions." });
    }
  };

  const links = [
    { label: "Open in ChatGPT", href: `https://chatgpt.com/?q=${aiPrompt}` },
    { label: "Open in Claude", href: `https://claude.ai/new?q=${aiPrompt}` },
    { label: "Open in v0", href: `https://v0.dev/chat?q=${aiPrompt}` },
  ];

  return (
    <div ref={containerRef} className={cn("relative inline-flex shrink-0", className)}>
      <div className="inline-flex h-8 items-stretch overflow-hidden rounded-lg border border-border bg-background">
        <button
          type="button"
          onClick={handleCopyMarkdown}
          className="inline-flex items-center gap-1.5 px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Copy Page</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="More copy and open options"
          className="inline-flex w-7 items-center justify-center border-l border-border text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-10 z-50 w-48 rounded-xl border border-border bg-card p-1.5"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleCopyMarkdown}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted/60 cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Copy as Markdown</span>
          </button>
          <div className="my-1 h-px bg-border/60" />
          {links.map((item) => (
            <a
              key={item.label}
              role="menuitem"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              <span>{item.label}</span>
              <ExternalLink className="h-3 w-3 opacity-60 shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
