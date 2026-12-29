"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  ExternalLink,
  Home,
  Link2,
  Moon,
  Printer,
  RotateCw,
  Sun,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

interface MenuState {
  open: boolean;
  x: number;
  y: number;
  selectedText: string;
  linkHref: string | null;
  canScrollUp: boolean;
}

interface MenuItemDef {
  id: string;
  label: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
  separatorBefore?: boolean;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function shouldPreserveNativeMenu(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""], [data-native-context-menu="true"]'
    )
  );
}

export function SiteContextMenu() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion() ?? false;

  const menuRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [state, setState] = useState<MenuState>({
    open: false,
    x: 0,
    y: 0,
    selectedText: "",
    linkHref: null,
    canScrollUp: false,
  });



  const close = useCallback(() => {
    setState((prev) => (prev.open ? { ...prev, open: false } : prev));
  }, []);

  // Clamp menu within viewport bounds after measuring
  useLayoutEffect(() => {
    if (!state.open || !menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const pad = 12;
    const maxX = Math.max(pad, window.innerWidth - rect.width - pad);
    const maxY = Math.max(pad, window.innerHeight - rect.height - pad);
    setPos({
      x: Math.min(Math.max(pad, state.x), maxX),
      y: Math.min(Math.max(pad, state.y), maxY),
    });
  }, [state.open, state.x, state.y, state.selectedText, state.linkHref, state.canScrollUp]);

  const copyText = useCallback(async (text: string, label = "Copied to clipboard") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast.success(label);
      } catch {
        toast.error("Could not copy to clipboard");
      }
      document.body.removeChild(ta);
    }
  }, []);

  const mod = isMac ? "⌘" : "Ctrl+";

  const items = React.useMemo(() => {
    const items: MenuItemDef[] = [];

    items.push(
      {
        id: "back",
        label: "Back",
        shortcut: isMac ? "⌘[" : "Alt+←",
        icon: ArrowLeft,
        onSelect: () => router.back(),
      },
      {
        id: "forward",
        label: "Forward",
        shortcut: isMac ? "⌘]" : "Alt+→",
        icon: ArrowRight,
        onSelect: () => router.forward(),
      },
      {
        id: "reload",
        label: "Reload",
        shortcut: `${mod}R`,
        icon: RotateCw,
        onSelect: () => window.location.reload(),
      }
    );

    if (state.selectedText) {
      items.push({
        id: "copy-selection",
        label: "Copy",
        shortcut: `${mod}C`,
        icon: Copy,
        separatorBefore: true,
        onSelect: () => {
          void copyText(state.selectedText);
        },
      });
    }

    if (state.linkHref) {
      items.push(
        {
          id: "open-link",
          label: "Open Link in New Tab",
          icon: ExternalLink,
          separatorBefore: !state.selectedText,
          onSelect: () => {
            window.open(state.linkHref!, "_blank", "noopener,noreferrer");
          },
        },
        {
          id: "copy-link",
          label: "Copy Link Address",
          icon: Link2,
          onSelect: () => {
            void copyText(state.linkHref!, "Link copied");
          },
        }
      );
    }

    items.push(
      {
        id: "copy-url",
        label: "Copy Page URL",
        icon: Link2,
        separatorBefore: true,
        onSelect: () => {
          void copyText(window.location.href, "Page URL copied");
        },
      },
      {
        id: "print",
        label: "Print…",
        shortcut: `${mod}P`,
        icon: Printer,
        onSelect: () => window.print(),
      }
    );

    items.push({
      id: "home",
      label: "Go to Home",
      icon: Home,
      separatorBefore: true,
      onSelect: () => router.push("/"),
    });

    if (state.canScrollUp) {
      items.push({
        id: "scroll-top",
        label: "Scroll to Top",
        icon: ArrowUp,
        onSelect: () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" }),
      });
    }

    items.push({
      id: "toggle-theme",
      label: theme === "dark" ? "Light Mode" : "Dark Mode",
      icon: theme === "dark" ? Sun : Moon,
      onSelect: () => toggleTheme(),
    });
    return items;
  }, [isMac, mod, router, state, copyText, prefersReducedMotion, theme, toggleTheme]);

  // Listen in bubble phase so nested component <ContextMenu> demos keep priority
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (shouldPreserveNativeMenu(e.target)) return;

      e.preventDefault();

      const selection = window.getSelection()?.toString().trim() ?? "";
      const anchor = e.target instanceof Element ? e.target.closest("a[href]") : null;
      const href = anchor instanceof HTMLAnchorElement ? anchor.href : null;

      setPos({ x: e.clientX, y: e.clientY });
      setMounted(true);
      setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
      setActiveIndex(0);
      setState({
        open: true,
        x: e.clientX,
        y: e.clientY,
        selectedText: selection,
        linkHref: href,
        canScrollUp: window.scrollY > 120,
      });
    };

    document.addEventListener("contextmenu", handleContextMenu);
    return () => document.removeEventListener("contextmenu", handleContextMenu);
  }, []);

  // Dismiss on outside click, scroll, resize, blur, and handle keyboard navigation
  useEffect(() => {
    if (!state.open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && menuRef.current.contains(e.target as Node)) return;
      close();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % items.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + items.length) % items.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = items[activeIndex];
        if (item) {
          close();
          item.onSelect();
        }
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close, { passive: true });
    window.addEventListener("blur", close);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [state.open, close, items, activeIndex]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {state.open && (
        <motion.div
          ref={menuRef}
          role="menu"
          aria-label="Page actions"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -2 }}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.14, ease: EASE_OUT }}
          style={{
            position: "fixed",
            top: pos.y,
            left: pos.x,
            zIndex: 2147483647,
            transformOrigin: "top left",
          }}
          className="min-w-[216px] rounded-xl border border-border bg-card/95 backdrop-blur-xl p-1.5 text-foreground select-none"
          onContextMenu={(e) => e.preventDefault()}
        >
          {items.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeIndex;
            return (
              <React.Fragment key={item.id}>
                {item.separatorBefore && (
                  <div className="my-1 mx-1.5 h-px bg-border/75" role="separator" />
                )}
                <button
                  type="button"
                  role="menuitem"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    close();
                    item.onSelect();
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium outline-none cursor-pointer",
                    "transition-[background-color,color,transform] duration-120 active:scale-[0.985]",
                    isActive
                      ? "bg-muted text-foreground"
                      : "bg-transparent text-foreground/85 hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 transition-colors duration-120",
                      isActive ? "text-foreground" : "text-muted-foreground"
                    )}
                  />
                  <span className="flex-1 text-left tracking-[-0.005em]">{item.label}</span>
                  {item.shortcut && (
                    <kbd className="ml-2 inline-flex items-center justify-center rounded border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground leading-none">
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
