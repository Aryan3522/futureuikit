"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, Copy, Eye, EyeOff, KeyRound, Layers, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WorkspaceBadge } from "./workspace-shell";
import type { AccessTokenSummary } from "@/lib/premium/tokens";
import { formatReceiptDate } from "@/components/checkout/format";

function StatusBadge({ status, scope }: { status: AccessTokenSummary["status"]; scope: AccessTokenSummary["scope"] }) {
  if (status === "active" && scope === "yearly") {
    return <WorkspaceBadge tone="success">Active · Unlimited</WorkspaceBadge>;
  }
  if (status === "active") {
    return <WorkspaceBadge tone="primary">1 download left</WorkspaceBadge>;
  }
  if (status === "used") {
    return <WorkspaceBadge tone="neutral">Used (0 left)</WorkspaceBadge>;
  }
  if (status === "expired") {
    return <WorkspaceBadge tone="warning">Expired</WorkspaceBadge>;
  }
  return <WorkspaceBadge tone="danger">Revoked</WorkspaceBadge>;
}

function TokenRow({
  item,
  titleMap,
  compact = false,
}: {
  item: AccessTokenSummary;
  titleMap?: Record<string, string>;
  compact?: boolean;
}) {
  const [revealed, setRevealed] = useState("");
  const [message, setMessage] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const label =
    item.scope === "yearly"
      ? "Premium Account Token"
      : (item.slug && titleMap?.[item.slug]) || item.slug || "Single Component";

  const cliCmd =
    item.scope === "yearly"
      ? `npx futureuikit add <slug> --token ${revealed || item.tokenPreview}`
      : `npx futureuikit add ${item.slug} --token ${revealed || item.tokenPreview}`;

  const handleTokenAction = async (key: "token" | "cli" | "reveal") => {
    setMessage("");
    if (key === "reveal" && revealed) return setRevealed("");
    try {
      const res = await fetch("/api/tokens?id=" + encodeURIComponent(item.id), {
        cache:"no-store", headers:{"X-Future-UI-Reveal":"token"}
      });
      const { token } = await res.json();
      if (!res.ok || !token?.token || token.status !== "active") {
        setRevealed("");
        const errText = token?.status === "used" ? "Used (0 left)" : "Token unavailable. Refresh your library.";
        setMessage(errText);
        toast.error("Token unavailable", { description: errText });
        return;
      }
      if (key === "reveal") {
        setRevealed(token.token);
        toast.info("Token revealed", { description: "Keep this token private." });
        return;
      }
      await navigator.clipboard.writeText(key === "cli"
        ? "npx futureuikit add " + (item.slug ?? "<slug>") + " --token " + token.token
        : token.token);
      setCopiedKey(key);
      toast.success(key === "cli" ? "CLI command copied" : "Token copied", {
        description: key === "cli" ? "Paste in your project terminal." : "Keep this token private.",
      });
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      const errText = "Unable to access this token. Check your session and clipboard permissions.";
      setMessage(errText);
      toast.error("Token error", { description: errText });
    }
  };

  return (
    <div
      className={cn(
        "rounded-[8px] border border-border bg-background space-y-3",
        compact ? "p-4" : "p-4 sm:p-5"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            {item.scope === "yearly" ? (
              <Layers className="h-4 w-4 text-primary shrink-0" />
            ) : (
              <KeyRound className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <span className="font-medium text-sm text-foreground truncate">{label}</span>
            <StatusBadge status={item.status} scope={item.scope} />
          </div>
          <p className="text-xs text-muted-foreground">
            {item.scope === "yearly" ? (
              item.expiresAt ? (
                <>View &amp; download all active premium components · Valid until {formatReceiptDate(item.expiresAt)} (UTC)</>
              ) : (
                <>View &amp; download all active premium components</>
              )
            ) : item.status === "used" && item.consumedAt ? (
              <>Single-use token for <code className="font-mono text-foreground/80">{item.slug}</code> · Used on {formatReceiptDate(item.consumedAt)}</>
            ) : item.sourceType === "legacy_purchase" ? (
              <>Single-use access to <code className="font-mono text-foreground/80">{item.slug}</code> · One source delivery</>
            ) : (
              <>Single-use token for <code className="font-mono text-foreground/80">{item.slug}</code> · One source delivery</>
            )}
          </p>
        </div>
        {item.scope === "single" && item.slug && !compact && (
          <Link
            href={`/components/${item.slug}`}
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors shrink-0"
          >
            Open component
          </Link>
        )}
      </div>

      {item.status !== "active" ? (
        <code className="text-xs text-muted-foreground">{item.tokenPreview}</code>
      ) : <>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex-1 min-w-0 rounded-lg border border-border/80 bg-muted/40 px-3 py-2 font-mono text-xs text-foreground overflow-x-auto select-text">
          <code className="whitespace-nowrap">{revealed || item.tokenPreview}</code>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            color="default"
            size="sm"
            disabled={item.status !== "active"}
            onClick={() => void handleTokenAction("reveal")}
            aria-label={revealed ? "Hide token" : "Reveal token"}
            className="h-10 px-3.5 rounded-[8px] text-xs cursor-pointer"
          >
            {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{revealed ? "Hide" : "Reveal"}</span>
          </Button>
          <Button
            type="button"
            variant="solid"
            color="default"
            size="sm"
            disabled={item.status !== "active"}
            onClick={() => void handleTokenAction("token")}
            aria-label="Copy token"
            className="h-10 px-3.5 rounded-[8px] text-xs cursor-pointer"
          >
            {copiedKey === "token" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === "token" ? "Copied" : "Copy token"}</span>
          </Button>
        </div>
      </div>

      </>}
      {message && <p role="status" className="text-xs">{message}</p>}
      {/* CLI Command */}
      {item.status === "active" && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/20 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0 font-mono text-[11px] text-muted-foreground overflow-x-auto select-text">
            <Terminal className="h-3.5 w-3.5 shrink-0" />
            <code className="whitespace-nowrap">{cliCmd}</code>
          </div>
          <button
            type="button"
            onClick={() => void handleTokenAction("cli")}
            aria-label="Copy CLI command with token"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[10px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0 cursor-pointer"
          >
            {copiedKey === "cli" ? (
              <>
                <Check className="h-3 w-3 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy CLI</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/** Single-order token card shown on checkout confirmation receipts. */
export function OrderTokenCard({
  token,
  componentTitle,
}: {
  token: AccessTokenSummary;
  componentTitle?: string;
}) {
  const titleMap =
    token.slug && componentTitle ? { [token.slug]: componentTitle } : undefined;

  return (
    <div className="rounded-xl border border-primary/25 bg-primary/[0.03] p-4 space-y-3">
      <div className="space-y-0.5">
        <p className="font-mono-label text-[11px] font-semibold uppercase tracking-wider text-primary">
          {token.scope === "yearly" ? "Your account access token" : "Your unique 1-time download token"}
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {token.scope === "yearly"
            ? "Use this token on the CLI or API to view and download all active premium components while your yearly pass is active. Keep it private."
            : "Use this token once via the CLI or the download button below. Once used, it cannot be reused. Keep it private."}
        </p>
      </div>
      <TokenRow item={token} titleMap={titleMap} compact />
    </div>
  );
}

/** Full dashboard section listing the user's yearly account token and single-component tokens. */
export function AccessTokensPanel({
  tokens,
  titleMap,
}: {
  tokens: AccessTokenSummary[];
  titleMap: Record<string, string>;
}) {
  const active = tokens.filter(t => t.status === "active");
  const archived = tokens.filter(t => t.status !== "active");
  const yearlyTokens = active.filter((t) => t.scope === "yearly");
  const singleTokens = active.filter((t) => t.scope === "single");

  return (
    <section
      aria-label="Access & download tokens"
      className="rounded-[12px] border border-border bg-card/40 p-4 sm:p-6 space-y-6"
    >
      {tokens.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-border bg-background p-8 text-center space-y-2.5">
          <p className="text-sm font-medium text-foreground">No access tokens yet</p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
            Purchase any premium component to receive a unique single-use download token, or unlock the yearly pass for an all-access account token.
          </p>
          <div className="pt-2">
            <Button asChild variant="outline" color="default" size="sm" className="h-10 px-4 rounded-[8px] text-xs font-medium">
              <Link href="/components">Browse Premium Components</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {yearlyTokens.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                All-access passes
              </h3>
              <div className="space-y-3">
                {yearlyTokens.map((item) => (
                  <TokenRow key={item.id} item={item} titleMap={titleMap} />
                ))}
              </div>
            </div>
          )}

          {singleTokens.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground">
                Single-use tokens
              </h3>
              <div className="space-y-3">
                {singleTokens.map((item) => (
                  <TokenRow key={item.id} item={item} titleMap={titleMap} />
                ))}
              </div>
            </div>
          )}
          {!active.length && <p className="text-sm text-muted-foreground">You have no active tokens.</p>}
          {archived.length > 0 && (
            <details className="border-t border-border pt-4">
              <summary className="cursor-pointer text-sm font-medium">Inactive tokens ({archived.length})</summary>
              <div className="mt-4 space-y-3">
                {archived.map(item => <TokenRow key={item.id} item={item} titleMap={titleMap} />)}
              </div>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
