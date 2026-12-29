"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Copy, Download, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { CodeBlock } from "@/components/shared/codeBlock";
import { cn } from "@/lib/utils";

export type PremiumSourceFile = {
  name: string;
  content: string;
  targetPath?: string;
};

function getLanguageForFile(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "ts":
      return "ts";
    case "js":
    case "mjs":
    case "cjs":
      return "javascript";
    case "jsx":
      return "jsx";
    case "css":
      return "css";
    case "json":
      return "json";
    case "md":
      return "markdown";
    default:
      return "tsx";
  }
}

/**
 * Renders private Pro source inline inside the Code tab — visually identical
 * to free components' CodeBlock — driven by the owner's click on the Code tab.
 * Never fetches during SSR or while the Preview tab is active.
 */
export function InlinePremiumCode({
  slug,
  title,
  files,
  busy,
  notice,
  hasOwnedAccess = true,
  onRetry,
  onDownload,
  onSubmitToken,
}: {
  slug: string;
  title: string;
  files: PremiumSourceFile[] | null;
  busy: "view" | "download" | null;
  notice: string;
  hasOwnedAccess?: boolean;
  onRetry: () => void;
  onDownload: () => void;
  onSubmitToken?: (token: string) => void;
}) {
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [tokenInput, setTokenInput] = useState("");

  const safeIdx = files && files[activeFileIdx] ? activeFileIdx : 0;
  const activeFile = files?.[safeIdx];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  // Loading state while fetching from private futureui-pro release
  if (busy === "view" && !activeFile) {
    return (
      <div className="flex min-h-[380px] w-full flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-muted/25 px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-24 rounded-md bg-muted animate-pulse" />
            <div className="h-6 w-16 rounded-md bg-muted/70 animate-pulse" />
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Loading source…</span>
          </span>
        </div>
        <div className="flex-1 space-y-3 p-6">
          <div className="h-3.5 w-2/5 rounded bg-muted animate-pulse" />
          <div className="h-3.5 w-3/4 rounded bg-muted/80 animate-pulse" />
          <div className="h-3.5 w-3/5 rounded bg-muted/70 animate-pulse" />
          <div className="h-3.5 w-4/5 rounded bg-muted/60 animate-pulse" />
          <div className="h-3.5 w-1/2 rounded bg-muted/50 animate-pulse" />
          <div className="h-3.5 w-2/3 rounded bg-muted/40 animate-pulse" />
        </div>
      </div>
    );
  }

  // Error / empty / token-unlock state
  if (!files || !activeFile) {
    const handleTokenSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = tokenInput.trim();
      if (!trimmed || !onSubmitToken) return;
      setTokenInput("");
      onSubmitToken(trimmed);
    };

    return (
      <div className="flex min-h-[380px] w-full flex-col items-center justify-center p-6 sm:p-8 text-center">
        <div className="w-full max-w-md space-y-4">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted/40 text-muted-foreground">
            {hasOwnedAccess ? <AlertCircle className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display text-base font-semibold tracking-tight text-foreground">
              {title} source code
            </h3>
            <p role="status" className="text-xs text-muted-foreground leading-relaxed">
              {notice ||
                (hasOwnedAccess
                  ? "Your purchase is verified. View the files directly without pasting a token."
                  : "Enter your unique Future UI token (fui_s_… or fui_y_…) to load this component’s source code from futureui-pro.")}
            </p>
          </div>

          <p className="text-sm font-medium">
            A single purchase has 1 download. Viewing or downloading uses it immediately.
            Save the JSON before you leave. Yearly access is reusable.
          </p>
          {onSubmitToken && (
            <form onSubmit={handleTokenSubmit} className="flex flex-col sm:flex-row gap-2 text-left">
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Paste token (fui_s_… or fui_y_…)"
                aria-label="Future UI access token"
                autoComplete="off"
                className="flex-1 h-9 rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                disabled={busy !== null || !tokenInput.trim()}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
              >
                {busy === "view" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" />
                )}
                <span>Use token &amp; view</span>
              </button>
            </form>
          )}

          {hasOwnedAccess && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={busy !== null}
                onClick={onRetry}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {busy === "view" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>View Source</span>
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={onDownload}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 disabled:opacity-50 cursor-pointer"
              >
                {busy === "download" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span>Download JSON</span>
              </button>
            </div>
          )}

          <p className="text-[11px] text-muted-foreground/80">
            <Link href="/dashboard?section=tokens" className="underline underline-offset-4 hover:text-foreground">
              Get your token in Dashboard
            </Link>
            {" · "}
            <Link href="/refunds" className="underline underline-offset-4 hover:text-foreground">
              Refund policy
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // Revealed: inline CodeBlock with sticky multi-file tabs, Copy, and JSON Download
  return (
    <div className="flex w-full flex-col">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card/95 backdrop-blur-sm px-3 py-2">
        <div className="flex items-center gap-1 overflow-x-auto min-w-0">
          {files.map((file, idx) => (
            <button
              key={file.name}
              type="button"
              onClick={() => setActiveFileIdx(idx)}
              title={file.targetPath || file.name}
              className={cn(
                "rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap cursor-pointer",
                idx === safeIdx
                  ? "bg-muted border border-border text-foreground font-medium"
                  : "border border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              {file.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border/70 bg-background px-2.5 font-mono text-[11px] text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={onDownload}
            aria-label={`Download ${slug} JSON package`}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border/70 bg-background px-2.5 font-mono text-[11px] text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-50 transition-colors"
          >
            {busy === "download" ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Download className="h-3 w-3" />
            )}
            <span className="hidden sm:inline">JSON</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 bg-muted/20 px-4 py-1.5 text-[11px] text-muted-foreground">
        <span className="font-mono truncate">{activeFile.targetPath || `components/ui/${activeFile.name}`}</span>
        <span>
          Source access recorded ·{" "}
          <Link href="/refunds" className="underline underline-offset-2 hover:text-foreground">
            Refund policy
          </Link>
        </span>
      </div>

      {notice && (
        <p role="status" className="border-b border-border/40 bg-muted/15 px-4 py-1.5 text-[11px] text-foreground/85">
          {notice}
        </p>
      )}

      <CodeBlock
        showHeader={false}
        language={getLanguageForFile(activeFile.name)}
        code={activeFile.content}
        className="w-full border-none rounded-none bg-transparent dark:bg-transparent shadow-none"
      />
    </div>
  );
}
