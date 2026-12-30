"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const useIsMounted = () => useSyncExternalStore(noopSubscribe, () => true, () => false);
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Home,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { PreviewContainer, DEFAULT_COLORS } from "@/route-components/preview-engine/PreviewContainer";
import { componentsList } from "@/data/component-library-data";
import {
  DEMO_SHAPES,
  DEMO_SPACINGS,
  DEMO_VARIANTS,
  ProDemoShell,
  useDemoPreset,
  type DemoColor,
  type DemoShape,
  type DemoSpacing,
  type DemoVariant,
} from "./demo-shell";
import { cn } from "@/lib/utils";

/* ─────────────────────────── 1. AI Chat ─────────────────────────── */

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const AI_REPLIES: Record<string, string> = {
  button:
    'Install with `npx futureuikit add button`. It supports 4 variants (`solid`, `outline`, `ghost`, `link`), 10 colors, 4 shapes, and 5 spacing steps out of the box.',
  theme:
    "Future UI uses unified CSS tokens (`--background`, `--foreground`, `--primary`, `--border`) so switching light/dark mode or color palettes stays consistent across all components.",
  icons:
    "Import animated icons directly from `futureuikit/icons` alongside `framer-motion` and `lucide-react`. Run `npx futureuikit add icons` to install peer dependencies.",
};

export function AIChatDemo() {
  return (
    <ProDemoShell title="AI Chat Interface" layouts={["default", "compact", "split"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass, layout }) => (
        <AIChatInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
          layout={layout}
        />
      )}
    </ProDemoShell>
  );
}

function AIChatInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
  layout,
}: {
  colorStyle: { bgSolid: string; bgSoft: string; border: string; text: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
  layout: string;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "m1",
      role: "assistant",
      text: "Hi! I'm your Future UI assistant. Ask me about components, themes, or animated icons.",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const msgCounterRef = useRef(2);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    const uid = msgCounterRef.current++;
    const aid = msgCounterRef.current++;
    const userMsg: ChatMsg = { id: `u-${uid}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    const lower = trimmed.toLowerCase();
    const reply = lower.includes("button")
      ? AI_REPLIES.button
      : lower.includes("theme") || lower.includes("color")
      ? AI_REPLIES.theme
      : lower.includes("icon")
      ? AI_REPLIES.icons
      : `Got it! Here's a quick tip for "${trimmed}": combine Future UI's unified variant, color, theme, shape, and spacing props for instant visual consistency.`;

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `a-${aid}`, role: "assistant", text: reply },
      ]);
      setTyping(false);
    }, 520);
  };

  return (
    <div
      style={halftoneStyle}
      className={cn(
        "mx-auto flex w-full flex-col overflow-hidden",
        layout === "compact" ? "max-w-sm" : "max-w-2xl",
        surfaceClass
      )}
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <span className={cn("inline-flex h-7 w-7 items-center justify-center rounded-lg", colorStyle.bgSolid)}>
            <Bot className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-foreground leading-none">Future AI</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Live interactive demo</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            setMessages([
              {
                id: "m1",
                role: "assistant",
                text: "Chat cleared. Ask me anything about Future UI!",
              },
            ])
          }
          className="inline-flex h-7 items-center gap-1 rounded-md border border-border/70 bg-background px-2 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <Trash2 className="h-3 w-3" />
          Clear
        </button>
      </div>

      <div className="flex flex-col gap-3 py-4 min-h-[220px] max-h-[280px] overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn("flex items-start gap-2.5", m.role === "user" && "flex-row-reverse")}
          >
            <span
              className={cn(
                "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/60 text-xs",
                m.role === "assistant" ? colorStyle.bgSoft : "bg-background text-foreground"
              )}
            >
              {m.role === "assistant" ? <Sparkles className="h-3 w-3" /> : <User className="h-3 w-3" />}
            </span>
            <div
              className={cn(
                "max-w-[82%] px-3 py-2 text-xs leading-relaxed border",
                shapeClass,
                m.role === "user"
                  ? cn(colorStyle.bgSolid, "border-transparent")
                  : "bg-muted/40 text-foreground border-border/60"
              )}
            >
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground pl-8">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Thinking…
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 pb-3">
        {["Explain Button props", "How do themes work?", "Using animated icons"].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="rounded-full border border-border/70 bg-background px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 pt-2 border-t border-border/60"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message Future AI…"
          aria-label="Message Future AI"
          className={cn(
            "flex-1 h-9 bg-background border border-border px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring",
            shapeClass
          )}
        />
        <button
          type="submit"
          aria-label="Send message"
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center transition-opacity hover:opacity-90 cursor-pointer shrink-0",
            shapeClass,
            colorStyle.bgSolid
          )}
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}

/* ─────────────────────────── 2. Terminal ─────────────────────────── */

export function TerminalDemo() {
  return (
    <ProDemoShell title="Terminal" layouts={["default", "compact", "wide"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass, layout }) => (
        <TerminalInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
          layout={layout}
        />
      )}
    </ProDemoShell>
  );
}

function TerminalInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
  layout,
}: {
  colorStyle: { bgSolid: string; text: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
  layout: string;
}) {
  const [lines, setLines] = useState<{ kind: "cmd" | "out"; text: string }[]>([
    { kind: "cmd", text: "npx futureuikit --version" },
    { kind: "out", text: "0.2.8" },
    { kind: "out", text: 'Type "help" for available commands.' },
  ]);
  const [cmd, setCmd] = useState("");
  const [copied, setCopied] = useState(false);

  const runCmd = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (trimmed === "clear") {
      setLines([]);
      setCmd("");
      return;
    }
    const lower = trimmed.toLowerCase();
    let out = `command not found: ${trimmed}. Try "help".`;
    if (lower === "help") out = "Commands: help, ls, npx futureuikit list, whoami, date, clear";
    else if (lower === "ls") out = "app/  components/ui/  hooks/  lib/utils.ts  package.json";
    else if (lower.includes("list")) out = "91 free components + 303 animated icons ready.";
    else if (lower === "whoami") out = "builder@futureui";
    else if (lower === "date") out = new Date().toLocaleString();
    else if (lower.startsWith("npx futureuikit add")) out = "✓ Installed component into components/ui/";

    setLines((prev) => [...prev, { kind: "cmd", text: trimmed }, { kind: "out", text: out }]);
    setCmd("");
  };

  return (
    <div
      style={halftoneStyle}
      className={cn(
        "mx-auto w-full overflow-hidden font-mono",
        layout === "compact" ? "max-w-md" : "max-w-2xl",
        surfaceClass
      )}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/60">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-2 text-[11px] text-muted-foreground">zsh — future-ui</span>
        </div>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(lines.map((l) => l.text).join("\n")).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
          className="inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="space-y-1.5 min-h-[160px] max-h-[220px] overflow-y-auto text-xs">
        {lines.map((l, i) => (
          <p key={i} className={l.kind === "cmd" ? "text-foreground" : "text-muted-foreground pl-3"}>
            {l.kind === "cmd" && <span className={cn("mr-2 font-semibold", colorStyle.text)}>$</span>}
            {l.text}
          </p>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCmd(cmd);
        }}
        className="flex items-center gap-2 mt-3 pt-3 border-t border-border/60 text-xs"
      >
        <span className={cn("font-semibold", colorStyle.text)}>$</span>
        <input
          value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          placeholder='Try "help" or "ls"'
          aria-label="Terminal command input"
          className={cn(
            "flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none",
            shapeClass
          )}
        />
      </form>
    </div>
  );
}

/* ─────────────────────────── 3. Command Palette ─────────────────────────── */

const CMD_ITEMS = [
  { group: "Navigation", label: "Browse Components", shortcut: "G C" },
  { group: "Navigation", label: "Open Documentation", shortcut: "G D" },
  { group: "Actions", label: "Copy CLI init command", shortcut: "⌘ I" },
  { group: "Actions", label: "Toggle Light / Dark Mode", shortcut: "⌘ T" },
  { group: "Components", label: "Install Button", shortcut: "⌘ 1" },
  { group: "Components", label: "Install Accordion", shortcut: "⌘ 2" },
];

export function CommandPaletteDemo() {
  return (
    <ProDemoShell title="Command Palette" layouts={["default", "compact"]}>
      {({ colorStyle, surfaceClass, halftoneStyle, shapeClass, layout }) => (
        <CommandPaletteInner
          colorStyle={colorStyle}
          surfaceClass={surfaceClass}
          halftoneStyle={halftoneStyle}
          shapeClass={shapeClass}
          layout={layout}
        />
      )}
    </ProDemoShell>
  );
}

function CommandPaletteInner({
  colorStyle,
  surfaceClass,
  halftoneStyle,
  shapeClass,
  layout,
}: {
  colorStyle: { bgSoft: string; text: string };
  surfaceClass: string;
  halftoneStyle?: React.CSSProperties;
  shapeClass: string;
  layout: string;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const filtered = useMemo(
    () => CMD_ITEMS.filter((i) => i.label.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  return (
    <div
      style={halftoneStyle}
      className={cn("mx-auto w-full overflow-hidden", layout === "compact" ? "max-w-sm" : "max-w-lg", surfaceClass)}
    >
      <div className="flex items-center gap-2.5 pb-3 border-b border-border/60">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && filtered.length) {
              e.preventDefault();
              setActive((a) => (a + 1) % filtered.length);
            } else if (e.key === "ArrowUp" && filtered.length) {
              e.preventDefault();
              setActive((a) => (a <= 0 ? filtered.length - 1 : a - 1));
            } else if (e.key === "Enter" && filtered[active]) {
              setPicked(filtered[active].label);
            }
          }}
          placeholder="Type a command or search…"
          aria-label="Command palette search"
          className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          ESC
        </kbd>
      </div>

      <div className="py-2 space-y-1">
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">No commands found.</p>
        ) : (
          filtered.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onMouseEnter={() => setActive(idx)}
              onClick={() => setPicked(item.label)}
              className={cn(
                "w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-left transition-colors cursor-pointer",
                shapeClass,
                idx === active ? colorStyle.bgSoft : "text-foreground hover:bg-muted/50"
              )}
            >
              <span className="truncate font-medium">{item.label}</span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] text-muted-foreground">{item.group}</span>
                <kbd className="rounded border border-border/70 bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                  {item.shortcut}
                </kbd>
              </span>
            </button>
          ))
        )}
      </div>

      {picked && (
        <div className="pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
          Executed: <strong className={cn("font-medium", colorStyle.text)}>{picked}</strong>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── 4. Browser Window (Interactive) ─────────────────────────── */

type BrowserWindowSize = "sm" | "md" | "lg";
type BrowserWindowState = "default" | "maximized" | "minimized" | "closed";

interface BrowserRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface BrowserTab {
  id: string;
  title: string;
  history: string[];
  historyIndex: number;
  reloadKey: number;
  loading: boolean;
}

interface BrowserBookmark {
  id: string;
  title: string;
  url: string;
  displayUrl: string;
  note: string;
}

const EASE_BROWSER_OUT = [0.23, 1, 0.32, 1] as const;
const NEW_TAB_URL = "about:newtab";
const DEFAULT_BROWSER_URL = "https://futureuikit.vercel.app";
const SEARCH_URL_PREFIX = "about:search?q=";

interface WikiSearchResult {
  pageid: number;
  title: string;
  snippet: string;
  url: string;
}

function getSearchQueryFromUrl(url: string): string | null {
  if (!url.startsWith(SEARCH_URL_PREFIX)) return null;
  try {
    return decodeURIComponent(url.slice(SEARCH_URL_PREFIX.length));
  } catch {
    return url.slice(SEARCH_URL_PREFIX.length);
  }
}

function stripHtmlSnippet(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .trim();
}

const BROWSER_COLOR_THEME: Record<DemoColor, { border: string; header: string; ring: string; accent: string }> = {
  default: { border: "border-black/10 dark:border-white/10", header: "bg-[#f3f4f6] dark:bg-zinc-900", ring: "ring-black/10 dark:ring-white/10", accent: "bg-foreground text-background" },
  blue: { border: "border-blue-500/25", header: "bg-blue-500/12", ring: "ring-blue-500/25", accent: "bg-blue-600 text-white" },
  emerald: { border: "border-emerald-500/25", header: "bg-emerald-500/12", ring: "ring-emerald-500/25", accent: "bg-emerald-600 text-white" },
  rose: { border: "border-rose-500/25", header: "bg-rose-500/12", ring: "ring-rose-500/25", accent: "bg-rose-600 text-white" },
  amber: { border: "border-amber-500/25", header: "bg-amber-500/12", ring: "ring-amber-500/25", accent: "bg-amber-500 text-zinc-950" },
  violet: { border: "border-violet-500/25", header: "bg-violet-500/12", ring: "ring-violet-500/25", accent: "bg-violet-600 text-white" },
  indigo: { border: "border-indigo-500/25", header: "bg-indigo-500/12", ring: "ring-indigo-500/25", accent: "bg-indigo-600 text-white" },
  sky: { border: "border-sky-500/25", header: "bg-sky-500/12", ring: "ring-sky-500/25", accent: "bg-sky-500 text-white" },
  slate: { border: "border-slate-500/25", header: "bg-slate-500/12", ring: "ring-slate-500/25", accent: "bg-slate-600 text-white" },
  orange: { border: "border-orange-500/25", header: "bg-orange-500/12", ring: "ring-orange-500/25", accent: "bg-orange-500 text-white" },
};

const BROWSER_BOOKMARKS: BrowserBookmark[] = [
  {
    id: "futureui",
    title: "Future UI",
    url: DEFAULT_BROWSER_URL,
    displayUrl: "futureuikit.vercel.app",
    note: "Component library",
  },
  {
    id: "wiki",
    title: "Wikipedia",
    url: "https://en.m.wikipedia.org/wiki/Main_Page",
    displayUrl: "en.m.wikipedia.org",
    note: "Encyclopedia",
  },
  {
    id: "osm",
    title: "OpenStreetMap",
    url: "https://www.openstreetmap.org/export/embed.html?bbox=-0.15%2C51.49%2C-0.08%2C51.52&layer=mapnik",
    displayUrl: "openstreetmap.org",
    note: "Interactive map",
  },
  {
    id: "example",
    title: "Example.com",
    url: "https://example.com",
    displayUrl: "example.com",
    note: "Simple web page",
  },
];

function getBrowserRadius(shape: DemoShape): number {
  switch (shape) {
    case "square":
      return 0;
    case "sharp":
      return 4;
    case "rounded":
      return 20;
    default:
      return 14;
  }
}

function getBrowserSpacingClass(spacing: DemoSpacing): string {
  switch (spacing) {
    case "2x":
      return "p-2";
    case "4x":
      return "p-4";
    case "6x":
      return "p-6";
    case "8x":
      return "p-8";
    default:
      return "";
  }
}

function normalizeBrowserInput(raw: string): string {
  const value = raw.trim();
  if (!value || value === NEW_TAB_URL || value.toLowerCase() === "new tab") {
    return NEW_TAB_URL;
  }
  if (value.startsWith(SEARCH_URL_PREFIX)) {
    return value;
  }
  if (value.startsWith("/")) {
    return value;
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  // Treat strings with a dot and no spaces as domain/URL inputs
  if (!/\s/.test(value) && value.includes(".")) {
    return `https://${value}`;
  }
  // Otherwise open the native in-browser search results view
  return `${SEARCH_URL_PREFIX}${encodeURIComponent(value)}`;
}

function getBrowserTabTitle(url: string): string {
  if (!url || url === NEW_TAB_URL) return "New Tab";
  const searchQuery = getSearchQueryFromUrl(url);
  if (searchQuery !== null) return `Search: ${searchQuery}`;
  if (url === "/docs") return "Future UI Docs";
  if (url === "/") return "Future UI";
  if (url.startsWith("/")) return url.slice(1) || "Local Page";
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "futureuikit.vercel.app") return "Future UI";
    if (parsed.hostname.includes("openstreetmap.org")) return "OpenStreetMap";
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function isEmbeddableSafeLocalPath(url: string): boolean {
  if (!url.startsWith("/")) return true;
  // Prevent recursively embedding this same preview page inside itself
  return !url.startsWith("/components/browser-window");
}

function isRemoteFrameUrl(url: string): boolean {
  return url !== NEW_TAB_URL && !url.startsWith(SEARCH_URL_PREFIX) && isEmbeddableSafeLocalPath(url);
}

function createTab(url = DEFAULT_BROWSER_URL, id?: string): BrowserTab {
  return {
    id: id ?? `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: getBrowserTabTitle(url),
    history: [url],
    historyIndex: 0,
    reloadKey: 0,
    loading: isRemoteFrameUrl(url),
  };
}

function BrowserSearchView({
  query,
  reloadKey,
  accentClass,
  onSearch,
  onOpenUrl,
}: {
  query: string;
  reloadKey: number;
  accentClass: string;
  onSearch: (nextQuery: string) => void;
  onOpenUrl: (url: string) => void;
}) {
  const [input, setInput] = useState(query);
  const [wikiResults, setWikiResults] = useState<WikiSearchResult[]>([]);
  const [loading, setLoading] = useState(() => Boolean(query.trim()));
  const [error, setError] = useState<string | null>(null);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return componentsList
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const controller = new AbortController();

    const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=10&srsearch=${encodeURIComponent(
      trimmed
    )}`;

    fetch(apiUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Search request failed");
        return res.json() as Promise<{
          query?: { search?: Array<{ pageid: number; title: string; snippet: string }> };
        }>;
      })
      .then((data) => {
        const items = data.query?.search ?? [];
        setWikiResults(
          items.map((item) => ({
            pageid: item.pageid,
            title: item.title,
            snippet: stripHtmlSnippet(item.snippet),
            url: `https://en.m.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, "_"))}`,
          }))
        );
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Live web results couldn't be loaded right now.");
        setWikiResults([]);
        setLoading(false);
      });

    return () => controller.abort();
  }, [query, reloadKey]);

  const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  const ddgUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
  const githubUrl = `https://github.com/search?q=${encodeURIComponent(query)}`;

  return (
    <div className="flex-1 w-full overflow-auto bg-background">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Refine search bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) onSearch(input.trim());
          }}
          className="flex items-center gap-2 h-10 px-3 rounded-lg border border-border bg-muted/30 focus-within:bg-background focus-within:ring-1 focus-within:ring-foreground/25"
        >
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search web or enter URL..."
            className="flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="submit"
            className={cn("px-3 py-1 rounded-md text-xs font-medium cursor-pointer shrink-0", accentClass)}
          >
            Search
          </button>
        </form>

        {/* External search shortcuts */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground pb-2 border-b border-border/60">
          <span>Also search on:</span>
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/30 text-foreground hover:bg-muted"
          >
            Google <ExternalLink className="h-2.5 w-2.5" />
          </a>
          <a
            href={ddgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/30 text-foreground hover:bg-muted"
          >
            DuckDuckGo <ExternalLink className="h-2.5 w-2.5" />
          </a>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/30 text-foreground hover:bg-muted"
          >
            GitHub <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>

        {/* Future UI component matches */}
        {localMatches.length > 0 && (
          <div className="space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Future UI Components ({localMatches.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {localMatches.map((item) => {
                const targetUrl = `${DEFAULT_BROWSER_URL}/components/${item.slug}`;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onOpenUrl(targetUrl)}
                    className="flex flex-col gap-0.5 text-left p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <span className="text-[10px] font-mono text-muted-foreground truncate">
                      futureuikit.vercel.app/components/{item.slug}
                    </span>
                    <span className="text-sm font-semibold text-foreground">{item.title}</span>
                    <span className="text-xs text-muted-foreground line-clamp-1">{item.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Live Web / Knowledge results */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Web Results for &ldquo;{query}&rdquo;
          </p>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((n) => (
                <div key={n} className="space-y-1.5 p-3 rounded-lg border border-border/50 bg-muted/15 animate-pulse">
                  <div className="h-2.5 w-40 rounded bg-muted" />
                  <div className="h-4 w-56 rounded bg-muted" />
                  <div className="h-3 w-full rounded bg-muted/80" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="p-4 rounded-lg border border-border bg-muted/20 text-xs text-muted-foreground space-y-2">
              <p>{error}</p>
              <a
                href={googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-2"
              >
                Search &ldquo;{query}&rdquo; on Google <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ) : wikiResults.length === 0 ? (
            <div className="p-4 rounded-lg border border-border bg-muted/20 text-xs text-muted-foreground">
              No direct results found for &ldquo;{query}&rdquo;. Try different keywords or use the Google / DuckDuckGo links above.
            </div>
          ) : (
            <div className="space-y-2.5">
              {wikiResults.map((result) => (
                <div
                  key={result.pageid}
                  className="group p-3 rounded-lg border border-border/70 hover:border-border bg-background hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenUrl(result.url)}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 truncate">
                        en.m.wikipedia.org/wiki/{result.title.replace(/ /g, "_")}
                      </p>
                      <h4 className="text-sm font-semibold text-foreground group-hover:underline underline-offset-2 mt-0.5">
                        {result.title}
                      </h4>
                      {result.snippet && (
                        <p className="text-xs text-muted-foreground leading-relaxed mt-1 line-clamp-2">
                          {result.snippet}…
                        </p>
                      )}
                    </button>
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in new tab"
                      aria-label={`Open ${result.title} externally`}
                      className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground shrink-0"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BrowserWindowDemo() {
  const preset = useDemoPreset();
  const [previewColor, setPreviewColor] = useState<DemoColor>(preset?.color ?? "default");
  const [previewVariant, setPreviewVariant] = useState<DemoVariant>(preset?.variant ?? "solid");
  const [previewSize, setPreviewSize] = useState<BrowserWindowSize>("md");
  const [previewShape, setPreviewShape] = useState<DemoShape>(preset?.shape ?? "default");
  const [previewSpacing, setPreviewSpacing] = useState<DemoSpacing>(preset?.spacing ?? "default");

  const pillClass = (active: boolean, uppercase = false) =>
    cn(
      "px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer",
      uppercase ? "uppercase" : "capitalize",
      active
        ? "bg-background text-foreground ring-1 ring-border"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
    );

  return (
    <PreviewContainer
      title="Browser Window"
      description="An interactive draggable, resizable browser window with minimize, maximize, close, tabs, history, and live website browsing."
      variantLabel="Window Style"
      canvasClassName="p-4 sm:p-8 bg-muted/15"
      colors={DEFAULT_COLORS}
      activeColor={previewColor}
      onColorChange={(next) => setPreviewColor(next as DemoColor)}
      variants={DEMO_VARIANTS}
      activeVariant={previewVariant}
      onVariantChange={(next) => setPreviewVariant(next as DemoVariant)}
      extraControls={
        <div className="flex flex-col gap-5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              Size
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {(["sm", "md", "lg"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setPreviewSize(s)} className={pillClass(previewSize === s)}>
                  {s === "sm" ? "Small" : s === "md" ? "Medium" : "Large"}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              Shape
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SHAPES.map((s) => (
                <button key={s} type="button" onClick={() => setPreviewShape(s)} className={pillClass(previewShape === s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] items-start sm:items-center gap-3 w-full">
            <span className="font-mono text-[11px] uppercase font-medium tracking-wider text-muted-foreground">
              Spacing
            </span>
            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-muted/40 rounded-lg border border-border/50 w-full">
              {DEMO_SPACINGS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPreviewSpacing(s)}
                  className={pillClass(previewSpacing === s, true)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-4xl mx-auto h-[440px] sm:h-[520px]">
        <BrowserWindowInner
          color={previewColor}
          variant={previewVariant}
          size={previewSize}
          shape={previewShape}
          spacing={previewSpacing}
        />
      </div>
    </PreviewContainer>
  );
}

function BrowserWindowInner({
  color,
  variant,
  size,
  shape,
  spacing,
}: {
  color: DemoColor;
  variant: DemoVariant;
  size: BrowserWindowSize;
  shape: DemoShape;
  spacing: DemoSpacing;
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  // Window chrome state
  const [windowState, setWindowState] = useState<BrowserWindowState>("default");
  const [isHiddenAfterExit, setIsHiddenAfterExit] = useState(false);
  const mounted = useIsMounted();
  const [rect, setRect] = useState<BrowserRect | null>(null);
  const [customRect, setCustomRect] = useState<BrowserRect | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isDraggingHeader, setIsDraggingHeader] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Interactive browser state (deterministic initial ID for clean SSR hydration)
  const nextTabIdRef = useRef(2);
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [createTab(DEFAULT_BROWSER_URL, "tab-1")]);
  const [activeTabId, setActiveTabId] = useState<string>("tab-1");
  const [addressInput, setAddressInput] = useState(DEFAULT_BROWSER_URL);
  const [newTabSearch, setNewTabSearch] = useState("");
  const [showEmbedTip, setShowEmbedTip] = useState(true);

  const placeholderRef = useRef<HTMLDivElement | null>(null);
  const windowOuterRef = useRef<HTMLDivElement | null>(null);
  const windowElRef = useRef<HTMLDivElement | null>(null);
  const addressRef = useRef<HTMLInputElement | null>(null);
  const liveRectRef = useRef<BrowserRect | null>(null);
  const activeAnimRef = useRef<Animation | null>(null);
  const pendingFlipRef = useRef<{
    kind: "flip" | "exit-min" | "exit-close" | "enter";
    from?: DOMRect;
  } | null>(null);
  const interactionRef = useRef({
    startX: 0,
    startY: 0,
    startRect: { top: 0, left: 0, width: 0, height: 0 },
    type: "" as "drag" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw" | "",
  });

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const currentUrl = activeTab.history[activeTab.historyIndex] ?? DEFAULT_BROWSER_URL;
  const searchQuery = getSearchQueryFromUrl(currentUrl);
  const isSearchPage = searchQuery !== null;
  const isNewTab = currentUrl === NEW_TAB_URL;
  const canGoBack = activeTab.historyIndex > 0;
  const canGoForward = activeTab.historyIndex < activeTab.history.length - 1;
  const isSafeLocal = isEmbeddableSafeLocalPath(currentUrl);
  const isHttps = currentUrl.startsWith("https://") || currentUrl.startsWith("/");
  const externalHref = isSearchPage
    ? `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`
    : currentUrl;

  const isMaximized = windowState === "maximized";
  const isMinimized = windowState === "minimized";
  const isClosed = windowState === "closed";
  const isConcealed = isMinimized || isClosed;
  const activeRect = customRect || rect;
  const activeTheme = BROWSER_COLOR_THEME[color] ?? BROWSER_COLOR_THEME.default;
  const borderRadius = getBrowserRadius(shape);

  const isGhost = variant === "ghost";
  const isLink = variant === "link";
  const isSolid = variant === "solid";

  const headerHeight = size === "sm" ? "h-8" : size === "lg" ? "h-12" : "h-10";
  const dotSize = size === "sm" ? "w-2.5 h-2.5" : size === "lg" ? "w-3.5 h-3.5" : "w-3 h-3";
  const titleTextSize = size === "sm" ? "text-[10px]" : size === "lg" ? "text-xs" : "text-[11px]";

  const updatePosition = useCallback(() => {
    const el = placeholderRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const next: BrowserRect = {
      top: r.top + window.scrollY,
      left: r.left + window.scrollX,
      width: r.width,
      height: r.height,
    };
    setRect((prev) => {
      if (
        prev &&
        Math.abs(prev.top - next.top) < 0.5 &&
        Math.abs(prev.left - next.left) < 0.5 &&
        Math.abs(prev.width - next.width) < 0.5 &&
        Math.abs(prev.height - next.height) < 0.5
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    if (!mounted) return;
    updatePosition();
    window.addEventListener("resize", updatePosition, { passive: true });
    const observer = new ResizeObserver(updatePosition);
    if (placeholderRef.current) observer.observe(placeholderRef.current);
    return () => {
      window.removeEventListener("resize", updatePosition);
      observer.disconnect();
    };
  }, [mounted, updatePosition]);

  const queueFlipFromCurrent = useCallback(() => {
    const outer = windowOuterRef.current;
    const inner = windowElRef.current;
    if (!outer || !inner) return;
    const from = outer.getBoundingClientRect();
    inner.getAnimations().forEach((a) => a.cancel());
    activeAnimRef.current = null;
    pendingFlipRef.current = { kind: "flip", from };
  }, []);

  useEffect(() => {
    if (!isMaximized) return;
    const prevOverflow = document.body.style.overflow;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        queueFlipFromCurrent();
        setIsTransitioning(true);
        setWindowState("default");
      }
    };
    window.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = prevOverflow;
    };
  }, [isMaximized, queueFlipFromCurrent]);

  // Run GPU-composited WAAPI animations off the main thread (transform + opacity only)
  useLayoutEffect(() => {
    const pending = pendingFlipRef.current;
    const el = windowElRef.current;
    if (!pending || !el) return;
    pendingFlipRef.current = null;

    activeAnimRef.current?.cancel();
    el.getAnimations().forEach((a) => a.cancel());
    activeAnimRef.current = null;

    const finish = () => {
      setIsTransitioning(false);
    };

    if (pending.kind === "exit-min" || pending.kind === "exit-close") {
      const targetScale = pending.kind === "exit-min" ? 0.92 : 0.95;
      const targetY = pending.kind === "exit-min" ? 24 : 10;
      const anim = el.animate(
        prefersReducedMotion
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
              { transform: `translate3d(0, ${targetY}px, 0) scale(${targetScale})`, opacity: 0 },
            ],
        {
          duration: prefersReducedMotion ? 120 : 210,
          easing: "cubic-bezier(0.32, 0.72, 0, 1)",
          fill: "forwards",
        }
      );
      activeAnimRef.current = anim;
      anim.onfinish = () => {
        if (activeAnimRef.current !== anim) return;
        activeAnimRef.current = null;
        setIsHiddenAfterExit(true);
        setIsTransitioning(false);
      };
      return;
    }

    if (pending.kind === "enter") {
      el.style.visibility = "visible";
      const anim = el.animate(
        prefersReducedMotion
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { transform: "translate3d(0, 16px, 0) scale(0.95)", opacity: 0 },
              { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
            ],
        {
          duration: prefersReducedMotion ? 120 : 260,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "none",
        }
      );
      activeAnimRef.current = anim;
      anim.onfinish = () => {
        if (activeAnimRef.current !== anim) return;
        activeAnimRef.current = null;
        finish();
      };
      return;
    }

    // FLIP maximize / restore / snap-back — zero layout/paint work per frame
    const outer = windowOuterRef.current;
    const from = pending.from;
    if (!from || !outer || prefersReducedMotion) {
      finish();
      return;
    }
    const to = outer.getBoundingClientRect();
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    const sx = from.width / Math.max(to.width, 1);
    const sy = from.height / Math.max(to.height, 1);

    if (
      Math.abs(dx) < 0.5 &&
      Math.abs(dy) < 0.5 &&
      Math.abs(sx - 1) < 0.002 &&
      Math.abs(sy - 1) < 0.002
    ) {
      finish();
      return;
    }

    const anim = el.animate(
      [
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
        { transform: "translate3d(0, 0, 0) scale(1, 1)" },
      ],
      {
        duration: 280,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "none",
      }
    );
    activeAnimRef.current = anim;
    anim.onfinish = () => {
      if (activeAnimRef.current !== anim) return;
      activeAnimRef.current = null;
      finish();
    };
  }, [windowState, customRect, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      activeAnimRef.current?.cancel();
    };
  }, []);

  const startInteraction = useCallback(
    (e: React.PointerEvent, type: "drag" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw") => {
      if (!activeRect || isMaximized || isConcealed) return;
      e.preventDefault();
      e.stopPropagation();

      activeAnimRef.current?.cancel();
      activeAnimRef.current = null;
      const currentRect = customRect ? { ...customRect } : { ...activeRect };
      liveRectRef.current = currentRect;
      interactionRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        startRect: currentRect,
        type,
      };
      setIsInteracting(true);
      setIsDraggingHeader(type === "drag");
      document.body.style.userSelect = "none";
      document.body.style.cursor =
        type === "drag" ? "grabbing" : (e.currentTarget as HTMLElement).style.cursor || "auto";
    },
    [activeRect, customRect, isMaximized, isConcealed]
  );

  // Direct DOM style mutations inside rAF — zero React re-renders during drag/resize
  useEffect(() => {
    if (!isInteracting) return;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = windowOuterRef.current;
        if (!el) return;
        const { startX, startY, startRect, type } = interactionRef.current;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newTop = startRect.top;
        let newLeft = startRect.left;
        let newWidth = startRect.width;
        let newHeight = startRect.height;

        const MIN_WIDTH = 320;
        const MIN_HEIGHT = 240;

        if (type === "drag") {
          newTop = Math.max(0, startRect.top + dy);
          newLeft = startRect.left + dx;
          const maxLeft = window.innerWidth - 60;
          if (newLeft > maxLeft) newLeft = maxLeft;
          if (newLeft + newWidth < 60) newLeft = 60 - newWidth;
          el.style.transform = `translate3d(${newLeft}px, ${newTop}px, 0)`;
        } else {
          if (type.includes("n")) {
            const clampedDy = Math.min(dy, startRect.height - MIN_HEIGHT);
            newTop = startRect.top + clampedDy;
            newHeight = startRect.height - clampedDy;
          }
          if (type.includes("s")) {
            newHeight = Math.max(MIN_HEIGHT, startRect.height + dy);
          }
          if (type.includes("w")) {
            const clampedDx = Math.min(dx, startRect.width - MIN_WIDTH);
            newLeft = startRect.left + clampedDx;
            newWidth = startRect.width - clampedDx;
          }
          if (type.includes("e")) {
            newWidth = Math.max(MIN_WIDTH, startRect.width + dx);
          }
          el.style.transform = `translate3d(${newLeft}px, ${newTop}px, 0)`;
          el.style.width = `${newWidth}px`;
          el.style.height = `${newHeight}px`;
        }

        liveRectRef.current = { top: newTop, left: newLeft, width: newWidth, height: newHeight };
      });
    };

    const handlePointerUp = () => {
      cancelAnimationFrame(rafId);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      const finalRect = liveRectRef.current;
      setIsInteracting(false);
      setIsDraggingHeader(false);
      if (finalRect) {
        setCustomRect(finalRect);
      }
      if (interactionRef.current.type !== "drag") {
        window.dispatchEvent(new Event("resize"));
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      cancelAnimationFrame(rafId);
    };
  }, [isInteracting]);

  const handleCloseWindow = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    pendingFlipRef.current = { kind: "exit-close" };
    setIsTransitioning(true);
    setIsHiddenAfterExit(false);
    setWindowState("closed");
  }, []);

  const handleMinimize = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    pendingFlipRef.current = { kind: "exit-min" };
    setIsTransitioning(true);
    setIsHiddenAfterExit(false);
    setWindowState("minimized");
  }, []);

  const handleMaximize = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      queueFlipFromCurrent();
      setIsTransitioning(true);
      if (!isMaximized) {
        setWindowState("maximized");
      } else {
        setWindowState("default");
      }
    },
    [isMaximized, queueFlipFromCurrent]
  );

  const handleRestore = useCallback(() => {
    pendingFlipRef.current = { kind: "enter" };
    setIsTransitioning(true);
    setIsHiddenAfterExit(false);
    setWindowState("default");
  }, []);

  const handleReopen = useCallback(() => {
    pendingFlipRef.current = { kind: "enter" };
    setIsTransitioning(true);
    setIsHiddenAfterExit(false);
    setCustomRect(null);
    const fresh = createTab(DEFAULT_BROWSER_URL, `tab-${nextTabIdRef.current++}`);
    setTabs([fresh]);
    setActiveTabId(fresh.id);
    setWindowState("default");
  }, []);

  const handleSnapBack = useCallback(() => {
    queueFlipFromCurrent();
    setIsTransitioning(true);
    setCustomRect(null);
    setWindowState("default");
  }, [queueFlipFromCurrent]);

  // Browser navigation helpers
  const navigateTo = useCallback(
    (rawUrl: string) => {
      const normalized = normalizeBrowserInput(rawUrl);
      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== activeTab.id) return tab;
          const nextHistory = [...tab.history.slice(0, tab.historyIndex + 1), normalized];
          return {
            ...tab,
            title: getBrowserTabTitle(normalized),
            history: nextHistory,
            historyIndex: nextHistory.length - 1,
            reloadKey: tab.reloadKey + 1,
            loading: isRemoteFrameUrl(normalized),
          };
        })
      );
      const nextSearch = getSearchQueryFromUrl(normalized);
      setAddressInput(normalized === NEW_TAB_URL ? "" : nextSearch !== null ? nextSearch : normalized);
      setShowEmbedTip(true);
    },
    [activeTab.id]
  );

  const syncAddressForUrl = useCallback((url: string) => {
    const q = getSearchQueryFromUrl(url);
    setAddressInput(url === NEW_TAB_URL ? "" : q !== null ? q : url);
  }, []);

  const handleBack = useCallback(() => {
    const tab = tabs.find((t) => t.id === activeTab.id);
    if (!tab || tab.historyIndex <= 0) return;
    const nextIndex = tab.historyIndex - 1;
    const nextUrl = tab.history[nextIndex];
    syncAddressForUrl(nextUrl);
    setTabs((prev) =>
      prev.map((item) =>
        item.id !== activeTab.id
          ? item
          : {
              ...item,
              title: getBrowserTabTitle(nextUrl),
              historyIndex: nextIndex,
              loading: isRemoteFrameUrl(nextUrl),
            }
      )
    );
  }, [activeTab.id, syncAddressForUrl, tabs]);

  const handleForward = useCallback(() => {
    const tab = tabs.find((t) => t.id === activeTab.id);
    if (!tab || tab.historyIndex >= tab.history.length - 1) return;
    const nextIndex = tab.historyIndex + 1;
    const nextUrl = tab.history[nextIndex];
    syncAddressForUrl(nextUrl);
    setTabs((prev) =>
      prev.map((item) =>
        item.id !== activeTab.id
          ? item
          : {
              ...item,
              title: getBrowserTabTitle(nextUrl),
              historyIndex: nextIndex,
              loading: isRemoteFrameUrl(nextUrl),
            }
      )
    );
  }, [activeTab.id, syncAddressForUrl, tabs]);

  const handleReload = useCallback(() => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id) return tab;
        const url = tab.history[tab.historyIndex];
        return {
          ...tab,
          reloadKey: tab.reloadKey + 1,
          loading: isRemoteFrameUrl(url),
        };
      })
    );
  }, [activeTab.id]);

  const handleNewTab = useCallback(() => {
    const tab = createTab(NEW_TAB_URL, `tab-${nextTabIdRef.current++}`);
    setTabs((prev) => [...prev, tab]);
    setActiveTabId(tab.id);
    setAddressInput("");
    setTimeout(() => addressRef.current?.focus(), 20);
  }, []);

  const handleCloseTab = useCallback(
    (e: React.MouseEvent, tabId: string) => {
      e.stopPropagation();
      if (tabs.length === 1) {
        const fresh = createTab(NEW_TAB_URL, `tab-${nextTabIdRef.current++}`);
        setTabs([fresh]);
        setActiveTabId(fresh.id);
        setAddressInput("");
        return;
      }
      const idx = tabs.findIndex((t) => t.id === tabId);
      const next = tabs.filter((t) => t.id !== tabId);
      setTabs(next);
      if (activeTab.id === tabId) {
        const fallback = next[Math.min(idx, next.length - 1)] ?? next[0];
        setActiveTabId(fallback.id);
        syncAddressForUrl(fallback.history[fallback.historyIndex] ?? NEW_TAB_URL);
      }
    },
    [activeTab.id, syncAddressForUrl, tabs]
  );

  const handleFrameLoad = useCallback((tabId: string) => {
    setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, loading: false } : t)));
  }, []);

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo(addressInput);
    addressRef.current?.blur();
  };

  const baseTop = activeRect?.top ?? 0;
  const baseLeft = activeRect?.left ?? 0;
  const baseWidth = activeRect?.width ?? 0;
  const baseHeight = activeRect?.height ?? 0;

  const windowElement = (
    <div
      ref={windowOuterRef}
      style={
        isMaximized
          ? {
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100dvh",
              margin: 0,
              transform: "translate3d(0, 0, 0)",
              pointerEvents: "auto",
              visibility: "visible",
              zIndex: 2147483647,
            }
          : {
              position: "absolute",
              top: 0,
              left: 0,
              width: baseWidth,
              height: baseHeight,
              margin: 0,
              transform: `translate3d(${baseLeft}px, ${baseTop}px, 0)`,
              pointerEvents: isConcealed ? "none" : "auto",
              visibility: isHiddenAfterExit ? "hidden" : "visible",
            }
      }
    >
    <div
      ref={windowElRef}
      className={cn(
        "relative w-full h-full flex flex-col overflow-hidden",
        !isGhost && !isLink ? "border" : "border border-transparent",
        !isGhost && !isLink && activeTheme.border,
        isSolid ? "bg-background" : variant === "outline" ? "bg-background/95" : "bg-background/90",
        customRect && !isMaximized && !isConcealed && cn("ring-1", activeTheme.ring)
      )}
      style={{
        borderRadius: isMaximized ? 0 : borderRadius,
        transformOrigin: "top left",
        willChange: isInteracting || isTransitioning ? "transform, opacity" : "auto",
        pointerEvents: isConcealed ? "none" : "auto",
      }}
    >
      {/* 8-Edge Resize Handles */}
      {!isMaximized && !isConcealed && (
        <>
          <div className="absolute top-0 left-0 w-full h-1.5 cursor-ns-resize z-[60]" onPointerDown={(e) => startInteraction(e, "n")} />
          <div className="absolute bottom-0 left-0 w-full h-1.5 cursor-ns-resize z-[60]" onPointerDown={(e) => startInteraction(e, "s")} />
          <div className="absolute top-0 left-0 w-1.5 h-full cursor-ew-resize z-[60]" onPointerDown={(e) => startInteraction(e, "w")} />
          <div className="absolute top-0 right-0 w-1.5 h-full cursor-ew-resize z-[60]" onPointerDown={(e) => startInteraction(e, "e")} />
          <div className="absolute top-0 left-0 w-3 h-3 cursor-nwse-resize z-[70]" onPointerDown={(e) => startInteraction(e, "nw")} />
          <div className="absolute top-0 right-0 w-3 h-3 cursor-nesw-resize z-[70]" onPointerDown={(e) => startInteraction(e, "ne")} />
          <div className="absolute bottom-0 left-0 w-3 h-3 cursor-nesw-resize z-[70]" onPointerDown={(e) => startInteraction(e, "sw")} />
          <div className="absolute bottom-0 right-0 w-3 h-3 cursor-nwse-resize z-[70]" onPointerDown={(e) => startInteraction(e, "se")} />
        </>
      )}

      {/* Title Bar + Tab Strip */}
      <div
        className={cn(
          "w-full shrink-0 flex items-center px-3 sm:px-3.5 gap-2.5 z-50 select-none transition-colors duration-200",
          headerHeight,
          !isGhost && !isLink ? "border-b" : "border-b border-transparent",
          !isGhost && !isLink && activeTheme.border,
          isSolid ? activeTheme.header : variant === "outline" ? "bg-muted/40" : "bg-transparent"
        )}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          startInteraction(e, "drag");
        }}
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          handleMaximize(e);
        }}
        style={{
          cursor: isMaximized ? "default" : isDraggingHeader ? "grabbing" : "grab",
        }}
      >
        {/* Traffic Light Controls: Close / Minimize / Maximize */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-label="Close browser window"
            title="Close"
            onClick={handleCloseWindow}
            className={cn(
              "rounded-full bg-[#ff5f57] border border-black/10 hover:brightness-110 active:scale-95 transition-[filter,transform] duration-150 cursor-pointer group flex items-center justify-center",
              dotSize
            )}
          >
            <span className="opacity-0 group-hover:opacity-100 text-[9px] text-black/65 font-bold leading-none">×</span>
          </button>
          <button
            type="button"
            aria-label="Minimize browser window"
            title="Minimize"
            onClick={handleMinimize}
            className={cn(
              "rounded-full bg-[#febc2e] border border-black/10 hover:brightness-110 active:scale-95 transition-[filter,transform] duration-150 cursor-pointer group flex items-center justify-center",
              dotSize
            )}
          >
            <span className="opacity-0 group-hover:opacity-100 text-[10px] text-black/65 font-bold leading-none">−</span>
          </button>
          <button
            type="button"
            aria-label={isMaximized ? "Restore browser window" : "Maximize browser window"}
            title={isMaximized ? "Restore" : "Maximize"}
            onClick={handleMaximize}
            className={cn(
              "rounded-full bg-[#28c840] border border-black/10 hover:brightness-110 active:scale-95 transition-[filter,transform] duration-150 cursor-pointer group flex items-center justify-center",
              dotSize
            )}
          >
            <span className="opacity-0 group-hover:opacity-100 text-[8px] text-black/65 font-bold leading-none">
              {isMaximized ? "⧉" : "+"}
            </span>
          </button>
        </div>

        {/* Interactive Tabs */}
        <div className="flex-1 flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar py-1">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTabId(tab.id);
                  syncAddressForUrl(tab.history[tab.historyIndex] ?? NEW_TAB_URL);
                }}
                className={cn(
                  "group flex items-center gap-1.5 h-6 sm:h-7 max-w-[160px] min-w-[84px] px-2 rounded-md border transition-colors cursor-pointer shrink-0",
                  titleTextSize,
                  isActive
                    ? "bg-background text-foreground border-border"
                    : "bg-transparent text-muted-foreground border-transparent hover:bg-background/50 hover:text-foreground"
                )}
              >
                <Globe className="h-3 w-3 shrink-0 opacity-70" />
                <span className={cn("truncate flex-1", isLink && "underline underline-offset-2")}>
                  {tab.title}
                </span>
                <button
                  type="button"
                  aria-label={`Close ${tab.title}`}
                  onClick={(e) => handleCloseTab(e, tab.id)}
                  className="p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground opacity-70 group-hover:opacity-100 cursor-pointer"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            aria-label="New tab"
            title="New tab"
            onClick={handleNewTab}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-background/70 hover:text-foreground transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-2 py-0.5 font-mono text-[10px] text-muted-foreground shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Live
        </span>
      </div>

      {/* Navigation & Address Bar */}
      <div
        className={cn(
          "relative flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 shrink-0 border-b",
          !isGhost && !isLink ? activeTheme.border : "border-border/50",
          "bg-background"
        )}
      >
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            aria-label="Go back"
            disabled={!canGoBack}
            onClick={handleBack}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Go forward"
            disabled={!canGoForward}
            onClick={handleForward}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Reload page"
            onClick={handleReload}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", activeTab.loading && "animate-spin")} />
          </button>
          <button
            type="button"
            aria-label="Home"
            onClick={() => navigateTo(NEW_TAB_URL)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
          </button>
        </div>

        <form onSubmit={handleAddressSubmit} className="flex-1 min-w-0">
          <div className="flex items-center gap-2 h-7 px-2.5 rounded-md border border-border bg-muted/40 focus-within:bg-background focus-within:ring-1 focus-within:ring-foreground/25 transition-colors">
            {isNewTab || isSearchPage ? (
              <Search className="h-3 w-3 text-muted-foreground shrink-0" />
            ) : isHttps ? (
              <Lock className="h-3 w-3 text-emerald-500 shrink-0" />
            ) : (
              <Globe className="h-3 w-3 text-muted-foreground shrink-0" />
            )}
            <input
              ref={addressRef}
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              placeholder="Enter URL (e.g. futureuikit.vercel.app) or search..."
              aria-label="Address bar"
              spellCheck={false}
              className="flex-1 min-w-0 bg-transparent text-[11px] font-mono text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </form>

        {!isNewTab && (
          <a
            href={externalHref}
            target="_blank"
            rel="noopener noreferrer"
            title={isSearchPage ? "Search on Google in new tab" : "Open in real browser tab"}
            aria-label={isSearchPage ? "Search on Google in new tab" : "Open in real browser tab"}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        {/* Slim loading progress bar (transform string for compositor acceleration) */}
        {activeTab.loading && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-muted overflow-hidden">
            <motion.div
              className="h-full w-1/2 bg-foreground/60"
              initial={{ transform: "translateX(-100%)" }}
              animate={{ transform: "translateX(220%)" }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        )}
      </div>

      {/* Bookmarks Bar */}
      <div className="flex items-center gap-1 px-2.5 sm:px-3 py-1 shrink-0 border-b border-border/60 bg-muted/20 overflow-x-auto no-scrollbar">
        {BROWSER_BOOKMARKS.map((bm) => {
          const active = currentUrl === bm.url;
          return (
            <button
              key={bm.id}
              type="button"
              onClick={() => navigateTo(bm.url)}
              className={cn(
                "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0",
                active
                  ? cn(activeTheme.accent)
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Globe className="h-2.5 w-2.5 opacity-75" />
              {bm.title}
            </button>
          );
        })}
      </div>

      {/* Browser Viewport Area */}
      <div
        className={cn("relative flex-1 w-full min-h-0 flex flex-col bg-background", getBrowserSpacingClass(spacing))}
        style={{
          pointerEvents: isInteracting || isTransitioning || isConcealed ? "none" : "auto",
        }}
      >
        {isNewTab ? (
          <div className="flex-1 w-full overflow-auto flex flex-col items-center justify-center px-6 py-8 text-center">
            <div className="w-full max-w-lg space-y-6">
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  Interactive Browser
                </h3>
                <p className="text-xs text-muted-foreground">
                  Enter any website URL, search anything, or pick a bookmark below.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newTabSearch.trim()) {
                    navigateTo(newTabSearch);
                    setNewTabSearch("");
                  }
                }}
                className="flex items-center gap-2 h-10 px-3 rounded-lg border border-border bg-muted/30 focus-within:bg-background focus-within:ring-1 focus-within:ring-foreground/25"
              >
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={newTabSearch}
                  onChange={(e) => setNewTabSearch(e.target.value)}
                  placeholder="Search or enter website URL..."
                  className="flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button
                  type="submit"
                  className={cn("px-3 py-1 rounded-md text-xs font-medium cursor-pointer", activeTheme.accent)}
                >
                  Go
                </button>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
                {BROWSER_BOOKMARKS.map((bm) => (
                  <button
                    key={bm.id}
                    type="button"
                    onClick={() => navigateTo(bm.url)}
                    className="flex flex-col gap-1 p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <Globe className="h-4 w-4 text-foreground/80" />
                    <span className="text-xs font-semibold text-foreground truncate">{bm.title}</span>
                    <span className="text-[10px] text-muted-foreground truncate">{bm.note}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : isSearchPage ? (
          <BrowserSearchView
            key={`${activeTab.id}-${searchQuery}-${activeTab.reloadKey}`}
            query={searchQuery}
            reloadKey={activeTab.reloadKey}
            accentClass={activeTheme.accent}
            onSearch={(nextQuery) => navigateTo(nextQuery)}
            onOpenUrl={(url) => navigateTo(url)}
          />
        ) : !isSafeLocal ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
            <Globe className="h-7 w-7 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              Previewing this page inside itself is disabled to prevent infinite nesting.
            </p>
            <button
              type="button"
              onClick={() => navigateTo("/docs")}
              className={cn("px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer", activeTheme.accent)}
            >
              Open Future UI Docs instead
            </button>
          </div>
        ) : (
          <div className="relative flex-1 min-h-0 flex flex-col">
            {showEmbedTip && currentUrl.startsWith("http") && (
              <div className="flex items-center justify-between gap-2 px-3 py-1 border-b border-border/60 bg-muted/30 text-[11px] text-muted-foreground shrink-0">
                <span className="truncate">
                  If this website refuses to connect, it blocks iframe embedding.
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-foreground underline underline-offset-2 whitespace-nowrap"
                  >
                    Open externally
                  </a>
                  <button
                    type="button"
                    aria-label="Dismiss tip"
                    onClick={() => setShowEmbedTip(false)}
                    className="hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
            <iframe
              key={`${activeTab.id}-${activeTab.reloadKey}-${currentUrl}`}
              src={currentUrl}
              title={activeTab.title}
              onLoad={() => handleFrameLoad(activeTab.id)}
              onError={() => handleFrameLoad(activeTab.id)}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              className="flex-1 w-full h-full border-0 bg-background"
            />
          </div>
        )}
      </div>
    </div>
    </div>
  );

  const hasVisibleSize = Boolean(activeRect && activeRect.width > 0 && activeRect.height > 0);

  return (
    <>
      <div
        ref={placeholderRef}
        className={cn("w-full h-full min-h-[260px] relative", (isClosed || isMinimized) && "z-10")}
        style={{ borderRadius }}
      >
        <AnimatePresence>
          {isMinimized && (
            <motion.button
              key="minimized-restore"
              type="button"
              onClick={handleRestore}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: EASE_BROWSER_OUT }}
              className={cn(
                "absolute inset-0 w-full h-full border border-dashed flex flex-col items-center justify-center gap-2 bg-muted/20 hover:bg-muted/35 active:scale-[0.995] transition-[background-color,transform] duration-150 cursor-pointer",
                activeTheme.border
              )}
              style={{ borderRadius }}
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                Browser Window — Minimized ({tabs.length} {tabs.length === 1 ? "tab" : "tabs"})
              </span>
              <span className="text-xs font-medium text-foreground">Click to restore</span>
            </motion.button>
          )}
          {isClosed && (
            <motion.div
              key="closed-reopen"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: EASE_BROWSER_OUT }}
              className={cn(
                "absolute inset-0 w-full h-full border border-dashed flex flex-col items-center justify-center gap-3 bg-muted/15",
                activeTheme.border
              )}
              style={{ borderRadius }}
            >
              <Globe className="h-6 w-6 text-muted-foreground" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                Browser Window Closed
              </span>
              <button
                type="button"
                onClick={handleReopen}
                className={cn("px-4 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-opacity hover:opacity-90", activeTheme.accent)}
              >
                Reopen Browser
              </button>
            </motion.div>
          )}
          {!isConcealed && customRect && windowState === "default" && (
            <motion.div
              key="detached-placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE_BROWSER_OUT }}
              className="absolute inset-0 border border-dashed border-border/70 flex flex-col items-center justify-center gap-2 bg-muted/15"
              style={{ borderRadius }}
            >
              <span className="font-mono text-[10px] text-muted-foreground font-medium uppercase tracking-widest select-none">
                Window Detached
              </span>
              <button
                type="button"
                onClick={handleSnapBack}
                className="text-xs font-medium text-foreground underline underline-offset-4 cursor-pointer"
              >
                Snap back
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {mounted &&
        hasVisibleSize &&
        createPortal(
          <div
            className="pointer-events-none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              zIndex: isMaximized || isInteracting || isTransitioning || customRect ? 2147483647 : 20,
              isolation: "isolate",
            }}
          >
            <AnimatePresence>
              {isMaximized && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.1 : 0.2, ease: EASE_BROWSER_OUT }}
                  className="bg-black/60 pointer-events-auto"
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100dvh",
                  }}
                  onClick={() => {
                    queueFlipFromCurrent();
                    setIsTransitioning(true);
                    setWindowState("default");
                  }}
                />
              )}
            </AnimatePresence>

            {windowElement}
          </div>,
          document.body
        )}
    </>
  );
}

/* ─────────────────────────── 5. Rich Text Editor (Original Tiptap Preview) ─────────────────────────── */

export { RichTextEditorDemo } from "./pro-rich-text-demo";

/* ─────────────────────────── 6. Workflow Builder (Original Canvas Preview) ─────────────────────────── */

export { WorkflowBuilderDemo } from "./pro-workflow-demo";
