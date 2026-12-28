"use client";

import { useEffect, useRef, useState } from "react";

type SourceFile = { name: string; content: string };
type Preview = { files: SourceFile[]; eventId: string };

function confirmAccess(url: string, id: string) {
  // Do not retry a source request if only the browser acknowledgement fails.
  void fetch(url, {
    method: "PATCH", headers: { "X-Source-Event": id }, keepalive: true,
  }).catch(() => {});
}

export function PremiumSource({ slug }: { slug: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const url = "/api/premium/" + encodeURIComponent(slug);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (preview && dialog.current?.open) confirmAccess(url, preview.eventId);
  }, [preview, url]);

  async function openSource(download: boolean) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(url + (download ? "?download=1" : ""), {
        cache: "no-store", signal: controller.signal,
      });
      const eventId = response.headers.get("X-Source-Event");
      if (!response.ok || !eventId) throw new Error("Delivery failed");
      const blob = await response.blob();
      const data = JSON.parse(await blob.text()) as { files: SourceFile[] };
      if (controller.signal.aborted) return;
      if (!data.files?.length) throw new Error("Empty source");
      if (download) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = slug + ".json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        confirmAccess(url, eventId);
        setNotice("Download requested. Check your browser’s downloads.");
      } else {
        setPreview({ files: data.files, eventId });
      }
    } catch {
      if (!controller.signal.aborted) setNotice("Could not load source. Check your sign-in and try again or contact support.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <>
      <button type="button" className="text-sm underline underline-offset-4 cursor-pointer" onClick={() => dialog.current?.showModal()}>
        View or download source
      </button>
      <dialog ref={dialog} aria-label={"Premium source for " + slug}
        className="fixed m-auto w-[min(92vw,800px)] max-h-[85vh] bg-background text-foreground border border-border rounded-2xl p-6 backdrop:bg-black/70"
        onClose={() => {
          request.current?.abort();
          request.current = null;
          setBusy(false);
          setPreview(null);
          setNotice("");
        }}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-semibold break-all">{slug}</h2>
          <button type="button" className="underline cursor-pointer" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <p className="my-5 text-sm text-muted-foreground">
          Viewing or downloading premium source is recorded and affects accidental-purchase refunds.
          Opening this dialog alone does not count.{" "}
          <a href="/refunds" className="underline">Refund policy</a>
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          <button type="button" className="rounded-lg bg-foreground text-background px-4 py-2 cursor-pointer disabled:opacity-50" disabled={busy || !!preview} onClick={() => openSource(false)}>View source</button>
          <button type="button" className="rounded-lg border border-border px-4 py-2 cursor-pointer disabled:opacity-50" disabled={busy} onClick={() => openSource(true)}>Download source (.json)</button>
        </div>
        <p role="status" className="mt-3 text-sm">{busy ? "Loading source…" : notice}</p>
        {preview?.files.map(file => (
          <section key={file.name} className="mt-6">
            <h3 className="font-mono text-sm mb-2">{file.name}</h3>
            <pre className="overflow-x-auto p-4 rounded-lg bg-muted text-xs"><code>{file.content}</code></pre>
          </section>
        ))}
      </dialog>
    </>
  );
}
