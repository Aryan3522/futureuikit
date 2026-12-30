"use client";

import React from"react";
import { toast } from "sonner";
import { Prism as SyntaxHighlighter } from"react-syntax-highlighter";
import {
 vscDarkPlus,
 vs,
} from"react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, CheckCircle2 } from"lucide-react";
import { useTheme } from"@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
 code: string;
 language?: string;
 filename?: string;
 showHeader?: boolean;
 className?: string;
}

export function CodeBlock({
 code,
 language ="tsx",
 filename,
 showHeader = true,
 className,
}: CodeBlockProps) {
 const [copied, setCopied] = React.useState(false);
 const { theme, mounted } = useTheme();
 const isDark = mounted ? theme === "dark" : true;

 const baseSyntaxStyle = isDark ? vscDarkPlus : vs;
 const activeSyntaxStyle = React.useMemo(() => {
 const preKey = 'pre[class*="language-"]';
 const preStyle = baseSyntaxStyle[preKey];
 if (!preStyle) return baseSyntaxStyle;
 const cleanedPre = { ...preStyle };
 delete cleanedPre.background;
 delete cleanedPre.backgroundColor;
 return { ...baseSyntaxStyle, [preKey]: cleanedPre };
 }, [baseSyntaxStyle]);

 const handleCopy = async () => {
 try {
 await navigator.clipboard.writeText(code);
 setCopied(true);
 toast.success("Code copied");
 setTimeout(() => setCopied(false), 1500);
 } catch {
 toast.error("Could not copy code", { description: "Check clipboard permissions." });
 }
 };

 return (
 <div className={cn("relative overflow-auto rounded-xl border border-border/80 bg-[#fafafa] text-zinc-900 dark:bg-[#0b0b0f] dark:text-zinc-100", className)}>
 {showHeader && (
 <div className="flex justify-between items-center px-4 py-2.5 bg-muted/25 border-b border-border/70">
 <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
 {filename || language}
 </span>

 <button
 onClick={handleCopy}
 aria-label={copied ? "Code copied" : "Copy code"}
 className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
 >
 {copied ? (
 <CheckCircle2
 size={15}
 className="text-emerald-500"
 />
 ) : (
 <Copy size={15} />
 )}
 </button>
 </div>
 )}

 <SyntaxHighlighter
 language={language}
 style={activeSyntaxStyle}
 wrapLines={true}
 wrapLongLines={true}
 customStyle={{
 margin: 0,
 padding:"1.25rem 1.5rem",
 fontSize:"0.8125rem",
 lineHeight:"1.65",
 background: "transparent",
 }}
 codeTagProps={{
 style: {
 fontFamily:
"var(--font-jetbrains-mono), monospace",
 },
 }}
 >
 {code}
 </SyntaxHighlighter>
 </div>
 );
}