"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, Code2, Copy, Download, Loader2, X } from "lucide-react";
import { CodeBlock } from "@/components/shared/codeBlock";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SourceFile = { name: string; content: string };
type Preview = { files: SourceFile[]; eventId: string };

function confirmAccess(url: string, id: string) {
  void fetch(url, {
    method: "PATCH",
    headers: { "X-Source-Event": id },
    keepalive: true,
  }).catch(() => {});
}

export async function getSourceErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    if (body?.error) return body.error;
  } catch {
    // Fall through to status-based fallback message.
  }
  if (response.status === 403) {
    return "Active access could not be verified for this account. Open your Library or contact support.";
  }
  if (response.status === 404) {
    return "This component package is not available in the current release yet.";
  }
  if (response.status === 503) {
    return "Source delivery is temporarily unavailable right now. Please retry shortly or contact support.";
  }
  if (response.status >= 500) {
    return "Could not fetch source from the private release. Please retry or contact support.";
  }
  return "Source delivery could not be verified. Please retry or contact support.";
}

export function SourceActions({
  slug,
  layout = "row",
  onSingleUsed,
  className,
}: {
  slug: string;
  onSingleUsed?: () => void;
  layout?: "row" | "stacked" | "compact";
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const delivered = useRef<Blob | null>(null);
  const request = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busyMode, setBusyMode] = useState<"view" | "download" | null>(null);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const url = "/api/premium/" + encodeURIComponent(slug);

  useEffect(() => () => { request.current?.abort(); delivered.current = null; }, [slug]);
  useEffect(() => {
    if (preview?.eventId && dialog.current?.open) {
      confirmAccess(url, preview.eventId);
    }
  }, [preview, url]);

  async function runSource(download: boolean) {
    if (request.current) return;
    if (delivered.current && !download) {
      setPreview({files: (JSON.parse(await delivered.current.text()) as {files: SourceFile[]}).files, eventId:""});
      dialog.current?.showModal();
      return;
    }
    if (delivered.current && download) {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(delivered.current);
      link.download = slug + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      return;
    }
    if (!window.confirm("Viewing or downloading uses your only delivery for a single purchase. Save the JSON before leaving. Yearly access is reusable. Continue?")) return;
    const controller = new AbortController();
    request.current = controller;
    setBusyMode(download ? "download" : "view");
    setNotice("");

    try {
      const response = await fetch(url + (download ? "?download=1" : ""), {
        cache: "no-store", headers: {"X-Future-UI-Claim":"source"},
        signal: controller.signal,
      });
      if (!response.ok) {
        const message = await getSourceErrorMessage(response);
        if (!controller.signal.aborted) {
          setNotice(message);
          toast.error("Source access failed", { description: message });
        }
        return;
      }
      const eventId = response.headers.get("X-Source-Event");
      if (!eventId) {
        if (!controller.signal.aborted) {
          const message = "Source delivery could not be verified. Please retry or contact support.";
          setNotice(message);
          toast.error("Delivery unverified", { description: message });
        }
        return;
      }
      const blob = await response.blob();
      const data = JSON.parse(await blob.text()) as { files: SourceFile[] };
      if (controller.signal.aborted) return;
      if (!data.files?.length) {
        const message = "This component package returned no files. Please contact support.";
        setNotice(message);
        toast.error("Package empty", { description: message });
        return;
      }

      delivered.current = blob;
      if (response.headers.get("X-Token-Scope") === "single") onSingleUsed?.();
      if (download) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = slug + ".json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        confirmAccess(url, eventId);
        setNotice("Download started. Check your browser’s downloads.");
        toast.success("Download started", {
          description: `${slug}.json saved to your downloads.`,
        });
      } else {
        setPreview({ files: data.files, eventId });
        setNotice("Save the JSON before closing. Single-use access has now been consumed.");
        toast.warning("Single-use access consumed", {
          description: "Save the JSON before closing this dialog.",
        });
        if (!dialog.current?.open) {
          dialog.current?.showModal();
        }
      }
    } catch {
      if (!controller.signal.aborted) {
        const message = "Network error while loading source. Check your connection and retry.";
        setNotice(message);
        toast.error("Network error", { description: message });
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusyMode(null);
      }
    }
  }

  async function copyFile(file: SourceFile) {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedFile(file.name);
      toast.success("File copied", { description: file.name });
      setTimeout(() => setCopiedFile(null), 1600);
    } catch {
      toast.error("Could not copy file", {
        description: "Check clipboard permissions and try again.",
      });
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      {layout === "compact" ? (
        <button type="button" disabled={busyMode !== null} onClick={() => void runSource(false)}
          className="text-sm underline underline-offset-4 disabled:opacity-50">
          {busyMode ? "Loading…" : "View Source"}
        </button>
      ) : (
      <>
      <div
        className={cn(
          "flex gap-2.5",
          layout === "stacked" ? "flex-col" : "flex-col sm:flex-row"
        )}
      >
        <Button
          type="button"
          variant="solid"
          color="default"
          size="md"
          disabled={busyMode !== null}
          onClick={() => runSource(true)}
          className="flex-1 h-11 rounded-xl font-medium active:scale-[0.985] transition-transform cursor-pointer"
        >
          {busyMode === "download" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>Download Source Code</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          color="default"
          size="md"
          disabled={busyMode !== null}
          onClick={() => runSource(false)}
          className="flex-1 h-11 rounded-xl font-medium active:scale-[0.985] transition-transform cursor-pointer"
        >
          {busyMode === "view" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Code2 className="h-4 w-4" />
          )}
          <span>View Source Code</span>
        </Button>
      </div>

      <p className="text-[11px] text-muted-foreground leading-relaxed">
        Single-component purchases consume their unique 1-time download token on source delivery. Yearly pass holders have unlimited access across all active premium components.{" "}
        <Link href="/dashboard?section=tokens" className="underline underline-offset-4 hover:text-foreground transition-colors">
          View tokens
        </Link>{" "}
        ·{" "}
        <Link href="/refunds" className="underline underline-offset-4 hover:text-foreground transition-colors">
          Refund policy
        </Link>
      </p>

      </>
      )}
      {notice && (
        <p role="status" className="text-xs text-foreground/85">
          {notice}
        </p>
      )}

      <dialog
        ref={dialog}
        aria-label={`Premium source for ${slug}`}
        className="fixed m-auto w-[min(94vw,860px)] max-h-[86dvh] bg-background text-foreground border border-border rounded-2xl p-0 backdrop:bg-black/75 backdrop:backdrop-blur-sm overflow-hidden"
        onClose={() => {
          request.current?.abort();
          request.current = null;
          setBusyMode(null);
          setPreview(null);
        }}
      >
        <div className="flex flex-col max-h-[86dvh]">
          <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4 bg-muted/20">
            <div className="min-w-0">
              <p className="font-mono-label text-[10px] uppercase tracking-widest text-muted-foreground">
                Verified source package
              </p>
              <h2 className="font-mono text-sm font-semibold text-foreground truncate">
                {slug}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close source preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 bg-background text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-y-auto p-6 space-y-6 select-text">
            {preview?.files.map((file) => (
              <section key={file.name} className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-mono text-xs font-medium text-foreground truncate">
                    {file.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyFile(file)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/30 px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
                  >
                    {copiedFile === file.name ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <CodeBlock showHeader={false} language={file.name.endsWith(".tsx") ? "tsx" : "ts"} code={file.content} />
              </section>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-3.5 bg-muted/15 text-xs text-muted-foreground">
            <span>Licensed for your personal and client projects.</span>
            <button
              type="button"
              onClick={() => runSource(true)}
              disabled={busyMode !== null}
              className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary underline underline-offset-4 cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download JSON</span>
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
