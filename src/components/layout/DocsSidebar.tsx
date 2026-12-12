"use client";

import React, { useMemo } from"react";
import Link from"next/link";
import { usePathname, useSearchParams } from"next/navigation";
import { componentsList } from"@/data/component-library-data";
import { cn } from"@/lib/utils";
import { Crown } from "lucide-react";

const NEW_ARRIVAL_SLUGS = [
  "glass-panel",
  "hover-glare-card",
  "minimal-button",
  "otp-input",
  "search",
  "skeuomorphic-button",
];

const FEATURED_PREMIUM_SLUGS = [
  "ai-chat",
  "command-palette",
  "kanban",
  "rich-text-editor",
  "workflow-builder",
  "noir-hero-3d",
];

const SIDEBAR_NAV = [
 {
 title:"LIBRARY",
 links: [
 { id:"components", label:"Components Directory"}
 ]
 },
 {
 title:"INTRODUCTION",
 links: [
 { id:"getting-started", label:"Getting Started"},
 { id:"installation", label:"Installation"},
 { id:"philosophy", label:"Core Philosophy"},
 ]
 },
 {
 title:"SYSTEM",
 links: [
 { id:"theming", label:"Theming"},
 { id:"typography", label:"Typography"},
 { id:"colors", label:"Color Palette"},
 ]
 }
];

export function DocsSidebar() {
 const pathname = usePathname();
 const searchParams = useSearchParams();
 const currentTab = searchParams.get("tab") ||"components";
 const currentCategory = searchParams.get("category");

 const newArrivalsComponents = useMemo(() => {
 return NEW_ARRIVAL_SLUGS
   .map(slug => componentsList.find(c => c.slug === slug))
   .filter((c): c is NonNullable<typeof c> => Boolean(c));
 }, []);

 const premiumComponents = useMemo(() => {
 return FEATURED_PREMIUM_SLUGS
   .map(slug => componentsList.find(c => c.slug === slug))
   .filter((c): c is NonNullable<typeof c> => Boolean(c));
 }, []);

 const availableCategories = useMemo(() => {
  const counts = new Map<string, number>();
  for (const item of componentsList) {
   counts.set(item.type, (counts.get(item.type) || 0) + 1);
  }
  return Array.from(counts.entries())
   .map(([type, count]) => ({ type, count }))
   .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));
 }, []);

 const isComponentsPage = pathname === "/components";

 // Determine if a component link is active
 const isComponentActive = (type: string, slug: string, id: string | number) => {
 return pathname === `/components/${slug}` || pathname === `/components/${type.toLowerCase()}/${slug}/${id}`;
 };

 const isNavActive = (id: string) => {
 return pathname ==="/components"&& currentTab === id && !currentCategory;
 };

 return (
 <aside className="w-64 shrink-0 hidden lg:block sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto overflow-x-hidden py-8 px-4 border-r border-border/40">
 <div className="space-y-8 pb-16">
 {SIDEBAR_NAV.map((section, idx) => (
 <div key={idx}>
 <h4 className="font-semibold text-sm text-foreground mb-3">{section.title}</h4>
 <ul className="space-y-1">
 {section.links.map((link, lIdx) => (
 <li key={lIdx}>
 <Link 
 href={`/components?tab=${link.id}`}
 className={cn(
"transition-colors py-1.5 px-2 block text-sm w-full rounded-md",
 isNavActive(link.id) 
 ?"bg-primary/10 text-primary font-medium"
 :"text-muted-foreground hover:text-foreground hover:bg-muted"
 )}
 >
 {link.label}
 </Link>
 </li>
 ))}
 </ul>
 </div>
 ))}

 {/* New Arrivals */}
 <div>
 <h4 className="font-semibold text-sm text-foreground mb-3">NEW ARRIVALS</h4>
 <ul className="space-y-1">
 {newArrivalsComponents.map((item, idx) => (
 <li key={idx}>
 <Link 
 href={`/components/${item.slug}`}
 className={cn(
"transition-colors py-1.5 px-2 block text-sm w-full rounded-md",
 isComponentActive(item.type, item.slug, item.id)
 ?"bg-primary/10 text-primary font-medium"
 :"text-muted-foreground hover:text-foreground hover:bg-muted"
 )}
 >
 {item.title}
 </Link>
 </li>
 ))}
 </ul>
 </div>

 {/* Premium */}
 <div>
 <h4 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
 <span>PREMIUM</span>
 <Crown size={13} className="text-amber-500" />
 </h4>
 <ul className="space-y-1">
 {premiumComponents.map((item, idx) => (
 <li key={idx}>
 <Link 
 href={`/components/${item.slug}`}
 className={cn(
"transition-colors py-1.5 px-2 flex items-center justify-between gap-2 text-sm w-full rounded-md",
 isComponentActive(item.type, item.slug, item.id)
 ?"bg-amber-500/15 text-amber-700 dark:text-amber-300 font-medium"
 :"text-muted-foreground hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-500/10"
 )}
 >
 <span className="truncate">{item.title}</span>
 <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
 PRO
 </span>
 </Link>
 </li>
 ))}
 </ul>
 </div>

 {/* Category Filters — Shown only on the Components page */}
 {isComponentsPage && (
  <div className="pt-4 border-t border-border/50">
   <div className="flex items-center justify-between mb-3">
    <h4 className="font-semibold text-sm text-foreground">FILTERS</h4>
    {currentCategory && (
     <Link
      href="/components?tab=components"
      className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4"
     >
      Clear
     </Link>
    )}
   </div>
   <ul className="space-y-1">
    <li>
     <Link
      href="/components?tab=components"
      className={cn(
       "transition-colors py-2 px-2 flex items-center justify-between gap-2 text-sm w-full rounded-[8px]",
       !currentCategory && currentTab === "components"
        ? "bg-primary/10 text-primary font-medium"
        : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
     >
      <span>All</span>
      <span className="font-mono text-[11px] opacity-75">
       {componentsList.length}
      </span>
     </Link>
    </li>
    {availableCategories.map((cat) => {
     const isActive =
      Boolean(currentCategory) &&
      currentCategory!.trim().toLowerCase() === cat.type.trim().toLowerCase();
     return (
      <li key={cat.type}>
       <Link
        href={`/components?tab=components&category=${encodeURIComponent(cat.type)}`}
        className={cn(
         "transition-colors py-2 px-2 flex items-center justify-between gap-2 text-sm w-full rounded-[8px]",
         isActive
          ? "bg-primary/10 text-primary font-medium"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
        )}
       >
        <span className="truncate">{cat.type}</span>
        <span className="font-mono text-[11px] opacity-75 shrink-0">
         {cat.count}
        </span>
       </Link>
      </li>
     );
    })}
   </ul>
  </div>
 )}
 </div>
 </aside>
 );
}
