"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CopyTextButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  toastTitle = "Copied to clipboard",
  className,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  toastTitle?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(toastTitle);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy", {
        description: "Check clipboard permissions and try again.",
      });
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      color="default"
      size="sm"
      onClick={() => void onCopy()}
      className={cn("h-8 px-2.5 rounded-[8px] text-[11px] font-medium gap-1.5 shrink-0", className)}
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
      ) : (
        <Copy className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </Button>
  );
}
