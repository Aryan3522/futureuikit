"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  label: string;
}

export function DocsToc({ items }: { items: readonly TocItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const updateActive = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom && items.length > 0) {
        setActiveId(items[items.length - 1].id);
        return;
      }

      let current = items[0]?.id ?? "";
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 140) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, [items]);

  return (
    <aside
      aria-label="On this page"
      className="hidden xl:block w-64 shrink-0 sticky top-24 self-start pt-2 pl-6 border-l border-border/40"
    >
      <div className="font-mono-label text-xs font-medium uppercase tracking-wider text-foreground/65 mb-3">
        On this page
      </div>
      <nav className="border-l border-border/70 flex flex-col gap-1">
        {items.map((item) => {
          const active = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={cn(
                "-ml-px border-l pl-3.5 py-1 text-[13px] transition-colors",
                active
                  ? "border-foreground text-foreground font-semibold"
                  : "border-transparent text-foreground/65 hover:text-foreground font-medium"
              )}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
