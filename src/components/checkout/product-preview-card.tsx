"use client";

import React from "react";
import { Code2, FileCode2, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function ProductPreviewCard({
  slug,
  title,
  category,
  description,
  details,
}: {
  slug: string;
  title: string;
  category: string;
  description: string;
  details: string[];
}) {
  return (
    <div className="rounded-[12px] border border-border bg-card/40 overflow-hidden">
      {/* Architectural Preview Frame (clean grid + component code identity, zero broken images) */}
      <div className="relative px-6 py-7 sm:px-7 sm:py-8 border-b border-border/70 bg-muted/25 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--foreground) / 0.05) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.05) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-primary">
              <FileCode2 className="h-5 w-5" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  color="indigo"
                  spacing="2x"
                  className="font-mono-label text-[10px]"
                >
                  <Sparkles className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
                <Badge
                  variant="outline"
                  color="default"
                  spacing="2x"
                  className="font-mono-label text-[10px] text-muted-foreground"
                >
                  {category}
                </Badge>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-foreground truncate">
                {title}
              </h2>
              <p className="font-mono text-xs text-muted-foreground truncate">
                components/ui/{slug}.tsx
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1 font-mono text-[11px] text-muted-foreground shrink-0">
            <Code2 className="h-3.5 w-3.5 text-primary" />
            <span>TSX · React 19</span>
          </span>
        </div>
      </div>

      {/* Product description & what's included */}
      <div className="p-6 sm:p-7 space-y-5">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border/60 text-xs">
          <div className="space-y-1">
            <p className="font-mono-label text-[10px] uppercase tracking-widest text-muted-foreground">
              What you receive
            </p>
            <p className="text-foreground/90 leading-relaxed">
              Full editable source package (view &amp; JSON download) delivered via your authenticated library.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono-label text-[10px] uppercase tracking-widest text-muted-foreground">
              License &amp; support
            </p>
            <p className="text-foreground/90 leading-relaxed">
              Licensed for personal &amp; client projects. No resale or redistribution. Billing support via MendSpire.
            </p>
          </div>
        </div>

        {details.length > 0 && (
          <div className="pt-4 border-t border-border/60 space-y-2.5">
            <p className="font-mono-label text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              <span>Included highlights</span>
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
              {details.slice(0, 4).map((item) => (
                <li key={item} className="flex items-start gap-2 leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 rounded-full bg-primary shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
