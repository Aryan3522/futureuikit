"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import Image from "next/image";
import type { User } from "@supabase/supabase-js";
import { useTheme } from "@/contexts/ThemeContext";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchInput } from "@/components/ui/search-input";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase-ssr/client";
import { cn } from "@/lib/utils";
import { componentsList } from "@/data/component-library-data";
import {
  DISCORD_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  PACKAGE_VERSION,
} from "@/lib/site-config";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChevronRightIcon,
  DiscordIcon,
  GithubIcon,
  LayoutGridIcon,
  LinkedinIcon,
  MenuIcon,
  MoonIcon,
  PlusIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
} from "@/icons";

export type HeaderColor =
  | "default"
  | "blue"
  | "emerald"
  | "rose"
  | "amber"
  | "violet"
  | "indigo"
  | "sky"
  | "slate"
  | "orange";
export type HeaderVariant = "solid" | "outline" | "ghost" | "glass";
export type HeaderTheme =
  | "default"
  | "modern"
  | "clean"
  | "futuristic"
  | "brutal"
  | "halftone";
export type HeaderShape = "default" | "square" | "rounded" | "sharp";
export type HeaderSpacing = "default" | "2x" | "4x" | "6x" | "8x";
export type HeaderLayout = "default" | "centered" | "left";

export interface HeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "color"> {
  color?: HeaderColor;
  variant?: HeaderVariant;
  theme?: HeaderTheme;
  shape?: HeaderShape;
  spacing?: HeaderSpacing;
  layout?: HeaderLayout;
}

interface NavItem {
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Components", href: "/components" },
  { label: "Docs", href: "/docs" },
];

type ColorData = {
  text: string;
  border: string;
  indicator: string;
  bgSoft: string;
  solidBg: string;
  glassBg: string;
  outlineBorder: string;
};

const colorThemeMap: Record<HeaderColor, ColorData> = {
  default: {
    text: "text-foreground",
    border: "border-border",
    indicator: "bg-foreground",
    bgSoft: "bg-muted/60",
    solidBg: "bg-background",
    glassBg: "bg-background/80",
    outlineBorder: "border-border/60",
  },
  blue: {
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-600/40 dark:border-blue-400/40",
    indicator: "bg-blue-600 dark:bg-blue-400",
    bgSoft: "bg-blue-600/10 dark:bg-blue-500/15",
    solidBg: "bg-blue-50 dark:bg-blue-950/50",
    glassBg: "bg-blue-50/80 dark:bg-blue-950/40",
    outlineBorder: "border-blue-600/30 dark:border-blue-500/30",
  },
  emerald: {
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-600/40 dark:border-emerald-400/40",
    indicator: "bg-emerald-600 dark:bg-emerald-400",
    bgSoft: "bg-emerald-600/10 dark:bg-emerald-500/15",
    solidBg: "bg-emerald-50 dark:bg-emerald-950/50",
    glassBg: "bg-emerald-50/80 dark:bg-emerald-950/40",
    outlineBorder: "border-emerald-600/30 dark:border-emerald-500/30",
  },
  rose: {
    text: "text-rose-600 dark:text-rose-400",
    border: "border-rose-600/40 dark:border-rose-400/40",
    indicator: "bg-rose-600 dark:bg-rose-400",
    bgSoft: "bg-rose-600/10 dark:bg-rose-500/15",
    solidBg: "bg-rose-50 dark:bg-rose-950/50",
    glassBg: "bg-rose-50/80 dark:bg-rose-950/40",
    outlineBorder: "border-rose-600/30 dark:border-rose-500/30",
  },
  amber: {
    text: "text-amber-600 dark:text-amber-400",
    border: "border-amber-600/40 dark:border-amber-400/40",
    indicator: "bg-amber-600 dark:bg-amber-400",
    bgSoft: "bg-amber-600/10 dark:bg-amber-500/15",
    solidBg: "bg-amber-50 dark:bg-amber-950/50",
    glassBg: "bg-amber-50/80 dark:bg-amber-950/40",
    outlineBorder: "border-amber-600/30 dark:border-amber-500/30",
  },
  violet: {
    text: "text-violet-600 dark:text-violet-400",
    border: "border-violet-600/40 dark:border-violet-400/40",
    indicator: "bg-violet-600 dark:bg-violet-400",
    bgSoft: "bg-violet-600/10 dark:bg-violet-500/15",
    solidBg: "bg-violet-50 dark:bg-violet-950/50",
    glassBg: "bg-violet-50/80 dark:bg-violet-950/40",
    outlineBorder: "border-violet-600/30 dark:border-violet-500/30",
  },
  indigo: {
    text: "text-indigo-600 dark:text-indigo-400",
    border: "border-indigo-600/40 dark:border-indigo-400/40",
    indicator: "bg-indigo-600 dark:bg-indigo-400",
    bgSoft: "bg-indigo-600/10 dark:bg-indigo-500/15",
    solidBg: "bg-indigo-50 dark:bg-indigo-950/50",
    glassBg: "bg-indigo-50/80 dark:bg-indigo-950/40",
    outlineBorder: "border-indigo-600/30 dark:border-indigo-500/30",
  },
  sky: {
    text: "text-sky-600 dark:text-sky-400",
    border: "border-sky-600/40 dark:border-sky-400/40",
    indicator: "bg-sky-600 dark:bg-sky-400",
    bgSoft: "bg-sky-600/10 dark:bg-sky-500/15",
    solidBg: "bg-sky-50 dark:bg-sky-950/50",
    glassBg: "bg-sky-50/80 dark:bg-sky-950/40",
    outlineBorder: "border-sky-600/30 dark:border-sky-500/30",
  },
  slate: {
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-600/40 dark:border-slate-400/40",
    indicator: "bg-slate-700 dark:bg-slate-300",
    bgSoft: "bg-slate-600/10 dark:bg-slate-500/15",
    solidBg: "bg-slate-50 dark:bg-slate-900/50",
    glassBg: "bg-slate-50/80 dark:bg-slate-900/40",
    outlineBorder: "border-slate-600/30 dark:border-slate-500/30",
  },
  orange: {
    text: "text-orange-600 dark:text-orange-400",
    border: "border-orange-600/40 dark:border-orange-400/40",
    indicator: "bg-orange-600 dark:bg-orange-400",
    bgSoft: "bg-orange-600/10 dark:bg-orange-500/15",
    solidBg: "bg-orange-50 dark:bg-orange-950/50",
    glassBg: "bg-orange-50/80 dark:bg-orange-950/40",
    outlineBorder: "border-orange-600/30 dark:border-orange-500/30",
  },
};

const getHeaderVariantClass = (
  variant: HeaderVariant,
  color: HeaderColor,
  theme: HeaderTheme,
  scrolled: boolean
) => {
  const c = colorThemeMap[color];
  const isBrutal = theme === "brutal";
  const borderStyle = isBrutal
    ? "border-b-4 border-black dark:border-white"
    : "border-b";

  switch (variant) {
    case "solid":
      return `${c.solidBg} ${borderStyle} ${color === "default" ? "border-border/60" : c.outlineBorder}`;
    case "outline":
      return `bg-transparent ${borderStyle} ${color === "default" ? "border-border/60" : c.outlineBorder}`;
    case "ghost":
      return scrolled
        ? `${c.glassBg} backdrop-blur-md ${borderStyle} ${color === "default" ? "border-border/50" : c.outlineBorder}`
        : "bg-transparent border-b border-transparent";
    case "glass":
    default:
      return cn(
        c.glassBg,
        "backdrop-blur-md supports-[backdrop-filter]:bg-background/75",
        borderStyle,
        scrolled
          ? color === "default"
            ? "border-border/70"
            : c.outlineBorder
          : color === "default"
          ? "border-border/40"
          : c.outlineBorder
      );
  }
};

// Strictly 4x border-radius and spacing
const getHeaderShapeClass = (shape: HeaderShape) => {
  switch (shape) {
    case "square":
      return "w-full rounded-none top-0 mt-0";
    case "rounded":
      return "w-[calc(100%-32px)] mx-auto rounded-[16px] top-4 mt-4 border-l border-r border-t";
    case "sharp":
      return "w-[calc(100%-32px)] mx-auto rounded-[4px] top-4 mt-4 border-l border-r border-t";
    case "default":
    default:
      return "w-full rounded-none top-0 mt-0";
  }
};

const getThemeClass = (theme: HeaderTheme) => {
  switch (theme) {
    case "modern":
      return "backdrop-blur-xl border-border/30";
    case "clean":
      return "border-b border-border/20";
    case "futuristic":
      return "border-b-2 ring-1 ring-border/40";
    case "brutal":
      return "border-b-4 border-black dark:border-white rounded-none";
    case "halftone":
      return "bg-[radial-gradient(currentColor_1px,transparent_1px)] [background-size:8px_8px]";
    case "default":
    default:
      return "";
  }
};

const getMobileNavThemeClass = (theme: HeaderTheme) => {
  switch (theme) {
    case "modern":
      return "border-l border-border/40";
    case "clean":
      return "border-l border-border/20";
    case "futuristic":
      return "border-l-2 ring-1 ring-border/40";
    case "brutal":
      return "border-l-4 border-black dark:border-white rounded-none";
    case "halftone":
      return "bg-[radial-gradient(currentColor_1px,transparent_1px)] [background-size:8px_8px]";
    case "default":
    default:
      return "";
  }
};

const getShapeClass = (shape: HeaderShape) => {
  switch (shape) {
    case "square":
      return "rounded-none";
    case "sharp":
      return "rounded-[4px]";
    case "rounded":
      return "rounded-[8px]";
    case "default":
    default:
      return "rounded-full";
  }
};

const getMobileNavShapeClass = (shape: HeaderShape, theme: HeaderTheme) => {
  if (theme === "brutal") return "rounded-none";
  switch (shape) {
    case "square":
      return "rounded-none";
    case "sharp":
      return "rounded-l-[8px]";
    case "rounded":
      return "rounded-l-[16px]";
    case "default":
    default:
      return "rounded-none";
  }
};

const getSpacingClass = (spacing: HeaderSpacing) => {
  switch (spacing) {
    case "2x":
      return "h-12 px-4 sm:px-6";
    case "4x":
      return "h-16 px-4 sm:px-6 lg:px-8";
    case "6x":
      return "h-16 px-6 sm:px-8 lg:px-10";
    case "8x":
      return "h-20 px-8 sm:px-10 lg:px-12";
    default:
      return "h-16 px-4 sm:px-6 lg:px-8";
  }
};

const getHeightClass = (spacing: HeaderSpacing) => {
  switch (spacing) {
    case "2x":
      return "h-12";
    case "4x":
      return "h-16";
    case "6x":
      return "h-16";
    case "8x":
      return "h-20";
    default:
      return "h-16";
  }
};

const isRouteActive = (pathname: string | null, href: string) => {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
};

const getUserDisplayName = (user: User) => {
  const nickname =
    (user.user_metadata?.nickname as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined);
  if (nickname?.trim()) return nickname.trim();
  return "Builder";
};

const getUserInitials = (user: User) => {
  const name = getUserDisplayName(user);
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const HeaderBrand = React.memo(({ shapeClass }: { shapeClass: string }) => (
  <div className="flex items-center shrink-0 gap-3">
    <Link href="/" className="flex items-center shrink-0 group gap-3">
      <div
        className={cn(
          "w-8 h-8 flex items-center justify-center overflow-hidden border border-border/70 bg-muted/40 transition-transform duration-200 group-hover:scale-105",
          shapeClass
        )}
      >
        <Image
          src="/future-ui-logo.webp"
          alt="Future UI Logo"
          width={32}
          height={32}
          priority
          className="w-full h-full object-cover"
        />
      </div>
      <span className="font-display text-lg font-bold tracking-tight text-foreground hidden sm:block">
        FUTURE_UI
      </span>
    </Link>
    <span
      className={cn(
        "hidden xl:inline-flex items-center px-2 py-1 text-[10px] font-mono leading-none tracking-wider text-muted-foreground bg-muted/50 border border-border/60 select-none",
        shapeClass
      )}
    >
      v{PACKAGE_VERSION}
    </span>
  </div>
));
HeaderBrand.displayName = "HeaderBrand";

const HeaderNavLinks = React.memo(
  ({
    pathname,
    activeTheme,
  }: {
    pathname: string | null;
    activeTheme: ColorData;
  }) => (
    <LayoutGroup id="fui-header-nav">
      <nav
        aria-label="Primary navigation"
        className="hidden lg:flex items-center gap-6"
      >
        {navItems.map((item) => {
          const isActive = isRouteActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative py-2 text-sm font-medium tracking-tight transition-colors duration-200",
                isActive
                  ? activeTheme.text
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{item.label}</span>
              {isActive && (
                <motion.span
                  layoutId="fui-header-active-underline"
                  initial={false}
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 36,
                    mass: 0.7,
                  }}
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[2px] rounded-full",
                    activeTheme.indicator
                  )}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </LayoutGroup>
  )
);
HeaderNavLinks.displayName = "HeaderNavLinks";

export const Header = React.memo(
  React.forwardRef<HTMLElement, HeaderProps>(
    (
      {
        className,
        color = "default",
        variant = "glass",
        theme: propTheme = "default",
        shape = "default",
        spacing = "default",
        layout = "default",
        ...props
      },
      ref
    ) => {
      const [mounted, setMounted] = useState(false);
      const [isOpen, setIsOpen] = useState(false);
      const [scrolled, setScrolled] = useState(false);
      const [hasToggledTheme, setHasToggledTheme] = useState(false);
      const [user, setUser] = useState<User | null>(null);
      const [authChecked, setAuthChecked] = useState(false);

      const { theme, toggleTheme } = useTheme() as {
        theme: string;
        toggleTheme: () => void;
      };
      const pathname = usePathname();
      const router = useRouter();

      useEffect(() => {
        const handle = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(handle);
      }, []);

      useEffect(() => {
        let subscription: { unsubscribe: () => void } | null = null;
        try {
          const supabase = createClient();
          // INITIAL_SESSION and later changes arrive in order on the shared client.
          const { data } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setAuthChecked(true);
          });
          subscription = data.subscription;
        } catch {
          setAuthChecked(true);
        }

        return () => {
          subscription?.unsubscribe();
        };
      }, []);

      const handleSignOut = async () => {
        try {
          const { error } = await createClient().auth.signOut({scope:"local"});
          if (error) throw error;
          window.location.replace("/");
        } catch {
          toast.error("Sign out failed", {
            description: "Check your connection and retry.",
          });
        }
      };

      useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
      }, []);

      useEffect(() => {
        setIsOpen(false);
      }, [pathname]);

      useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
          if (e.key === "Escape") setIsOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
      }, [isOpen]);

      const activeTheme = colorThemeMap[color];
      const shapeClass = getShapeClass(shape);
      const headerShapeClass = getHeaderShapeClass(shape);
      const mobileNavShapeClass = getMobileNavShapeClass(shape, propTheme);
      const spacingClass = getSpacingClass(spacing);
      const heightClass = getHeightClass(spacing);
      const variantClass = getHeaderVariantClass(
        variant,
        color,
        propTheme,
        scrolled
      );
      const themeClass = getThemeClass(propTheme);
      const mobileNavThemeClass = getMobileNavThemeClass(propTheme);

      return (
        <>
          {/* Top Announcement Strip (single-palette Electric Indigo, flat border-first) */}
          <div className="relative z-50 w-full h-9 bg-primary text-primary-foreground border-b border-primary/20">
            <Link
              href="/components"
              className="group mx-auto flex h-full w-full max-w-[1400px] items-center justify-center gap-2 px-4 sm:px-6 lg:px-8 text-xs font-medium transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="hidden sm:inline-flex items-center rounded-full bg-primary-foreground/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                New
              </span>
              <span className="truncate">
                Future UI v{PACKAGE_VERSION} — Free CLI components &amp; animated icons are live
              </span>
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <header
            ref={ref}
            {...props}
            className={cn(
              "sticky z-50 transition-colors duration-200 flex justify-center",
              headerShapeClass,
              variantClass,
              themeClass,
              heightClass,
              className
            )}
          >
            {/* Subtle bottom hairline shimmer when scrolled */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent transition-opacity duration-300",
                scrolled ? "opacity-100" : "opacity-0"
              )}
            />

            {/* Inner row locked to the global 1400px container spine */}
            <div
              className={cn(
                "mx-auto w-full max-w-[1400px] flex items-center justify-between gap-4 h-full",
                spacingClass
              )}
            >
              {/* Left Zone: Brand + Clean Nav Links */}
              {layout === "centered" ? (
                <>
                  <div className="flex-1 flex items-center justify-start gap-6">
                    <HeaderNavLinks
                      pathname={pathname}
                      activeTheme={activeTheme}
                    />
                  </div>
                  <div className="flex items-center justify-center shrink-0">
                    <HeaderBrand shapeClass={shapeClass} />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-8 shrink-0">
                  <HeaderBrand shapeClass={shapeClass} />
                  <HeaderNavLinks
                    pathname={pathname}
                    activeTheme={activeTheme}
                  />
                </div>
              )}

              {/* Right Zone: Search, Animated Socials, Single Theme Toggle, Auth CTA & Mobile Menu */}
              <div
                className={cn(
                  "flex items-center justify-end gap-2 sm:gap-3 shrink-0",
                  layout === "centered" && "flex-1"
                )}
              >
                <div className="hidden md:block">
                  <SearchInput
                    data={componentsList}
                    variant="glass"
                    shape={shape === "default" ? "rounded" : shape}
                    size="sm"
                    className="h-9 text-xs w-44 lg:w-48 xl:w-56"
                  />
                </div>

                {/* Navbar icons animate only while loading or entering the page; otherwise they stay static */}
                <div className="hidden md:flex items-center gap-1">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Future UI on GitHub"
                    title="GitHub"
                    className={cn(
                      "w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors duration-150",
                      shapeClass
                    )}
                  >
                    <GithubIcon animate className="w-4 h-4" />
                  </a>
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Join Future UI Discord community"
                    title="Discord"
                    className={cn(
                      "w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors duration-150",
                      shapeClass
                    )}
                  >
                    <DiscordIcon animate className="w-4 h-4" />
                  </a>
                </div>

                {/* Single Theme Toggle — icon animates only on page load/entry, staying static afterward */}
                <button
                  type="button"
                  onClick={() => {
                    setHasToggledTheme(true);
                    toggleTheme();
                  }}
                  aria-label="Toggle theme"
                  title={
                    theme === "dark"
                      ? "Switch to light mode"
                      : "Switch to dark mode"
                  }
                  className={cn(
                    "w-9 h-9 shrink-0 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-border/60 sm:border-transparent transition-colors duration-150",
                    shapeClass
                  )}
                >
                  {!mounted ? (
                    <div className="w-4 h-4" />
                  ) : theme === "dark" ? (
                    <SunIcon animate={!hasToggledTheme} className="w-4 h-4" />
                  ) : (
                    <MoonIcon animate={!hasToggledTheme} className="w-4 h-4" />
                  )}
                </button>

                {/* Hairline Divider */}
                <span
                  aria-hidden="true"
                  className="hidden sm:block h-4 w-px bg-border/60"
                />

                {/* Auth CTA (Logged out) or User Avatar Menu (Logged in) */}
                {!authChecked ? <span aria-hidden className="inline-block size-9" /> : user ? (
                  <DropdownMenu variant="clean">
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label="Open account menu"
                        className={cn(
                          "inline-flex items-center justify-center p-1 border border-border/70 hover:border-foreground/40 bg-muted/40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                          shapeClass
                        )}
                      >
                        <Avatar
                          src={
                            (user.user_metadata?.avatar_url as string | undefined) ||
                            (user.user_metadata?.picture as string | undefined)
                          }
                          alt={getUserDisplayName(user)}
                          fallback={getUserInitials(user)}
                          size="sm"
                          shape={shape}
                          color={color}
                          className="w-7 h-7 text-[11px]"
                        />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      sideOffset={8}
                      className="w-56 rounded-[12px] border border-border/80 bg-background/95 backdrop-blur-lg p-2 shadow-none"
                    >
                      <DropdownMenuLabel className="px-3 py-2 font-normal">
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="text-xs font-semibold text-foreground truncate">
                            {getUserDisplayName(user)}
                          </span>
                          <span className="text-[11px] font-mono text-muted-foreground truncate">
                            Member Workspace
                          </span>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="my-1 bg-border/60" />
                      <DropdownMenuItem
                        onSelect={() => router.push("/dashboard")}
                        className="px-3 py-2 rounded-[8px] text-xs font-medium gap-2 cursor-pointer"
                      >
                        <LayoutGridIcon className="w-4 h-4 text-muted-foreground" />
                        <span>Dashboard</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => router.push("/dashboard?section=preferences")}
                        className="px-3 py-2 rounded-[8px] text-xs font-medium gap-2 cursor-pointer"
                      >
                        <SettingsIcon className="w-4 h-4 text-muted-foreground" />
                        <span>Account Settings</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-1 bg-border/60" />
                      <DropdownMenuItem
                        onSelect={handleSignOut}
                        className="px-3 py-2 rounded-[8px] text-xs font-medium gap-2 text-destructive focus:text-destructive cursor-pointer"
                      >
                        <ArrowRightIcon className="w-4 h-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <div className="hidden sm:flex items-center gap-2 shrink-0">
                    <Link
                      href="/login"
                      className={cn(
                        "h-9 px-3 inline-flex items-center justify-center text-xs font-medium transition-colors duration-150 whitespace-nowrap",
                        shapeClass,
                        mounted && pathname === "/login"
                          ? "text-foreground bg-muted/70"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                      )}
                    >
                      Log in
                    </Link>
                    <Link
                      href="/signup"
                      className={cn(
                        "h-9 px-4 inline-flex items-center justify-center gap-2 text-xs font-medium bg-foreground text-background hover:opacity-90 active:scale-[0.98] transition-all duration-150 whitespace-nowrap",
                        shapeClass
                      )}
                    >
                      <span>Sign up</span>
                      <ArrowUpRightIcon className="w-3 h-3" />
                    </Link>
                  </div>
                )}

                {/* Mobile Menu Toggle */}
                <button
                  type="button"
                  onClick={() => setIsOpen((prev) => !prev)}
                  aria-label="Toggle navigation menu"
                  aria-expanded={isOpen}
                  aria-controls="mobile-navigation-drawer"
                  className={cn(
                    "lg:hidden w-9 h-9 shrink-0 flex items-center justify-center border border-border/60 bg-background/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors duration-150",
                    shapeClass
                  )}
                >
                  {isOpen ? (
                    <PlusIcon className="w-4 h-4 rotate-45" />
                  ) : (
                    <MenuIcon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Lightweight Mobile Drawer (portaled to body above overlays) */}
          {mounted &&
            createPortal(
              <AnimatePresence>
                {isOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      onClick={() => setIsOpen(false)}
                      className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-sm z-[110] lg:hidden"
                    />
                    <motion.aside
                      id="mobile-navigation-drawer"
                      role="dialog"
                      aria-modal="true"
                      initial={{ x: "-100%" }}
                      animate={{ x: 0 }}
                      exit={{ x: "-100%" }}
                      transition={{
                        type: "spring",
                        damping: 32,
                        stiffness: 340,
                        mass: 0.8,
                      }}
                      aria-label="Mobile navigation"
                      className={cn(
                        "fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-background border-r border-border/60 z-[120] lg:hidden flex flex-col p-6 gap-6 overflow-y-auto",
                        mobileNavShapeClass,
                        mobileNavThemeClass
                      )}
                    >
                  <div className="flex justify-between items-center">
                    <Link
                      href="/"
                      className="flex items-center shrink-0 group gap-3"
                      onClick={() => setIsOpen(false)}
                    >
                      <div
                        className={cn(
                          "w-8 h-8 flex items-center justify-center overflow-hidden border border-border/70 bg-muted/40",
                          shapeClass
                        )}
                      >
                        <Image
                          src="/future-ui-logo.webp"
                          alt="Future UI Logo"
                          width={32}
                          height={32}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-display text-lg font-bold tracking-tight text-foreground">
                        FUTURE_UI
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      aria-label="Close menu"
                      className={cn(
                        "w-9 h-9 flex items-center justify-center border border-border/60 bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors duration-150",
                        shapeClass
                      )}
                    >
                      <PlusIcon className="w-4 h-4 rotate-45" />
                    </button>
                  </div>

                  {/* Mobile Search (shown below md where navbar search hides) */}
                  <div className="md:hidden">
                    <SearchInput
                      data={componentsList}
                      variant="glass"
                      shape={shape === "default" ? "rounded" : shape}
                      size="sm"
                      className="h-9 text-xs w-full"
                    />
                  </div>

                  {/* Mobile Navigation Links */}
                  <nav className="flex flex-col gap-2 flex-1">
                    {navItems.map((item) => {
                      const isActive = isRouteActive(pathname, item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between px-4 py-3 text-sm font-medium border transition-colors duration-150",
                            shapeClass,
                            isActive
                              ? cn(
                                  activeTheme.bgSoft,
                                  activeTheme.text,
                                  activeTheme.border
                                )
                              : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40"
                          )}
                        >
                          <span>{item.label}</span>
                          <ChevronRightIcon className="w-4 h-4 opacity-70" />
                        </Link>
                      );
                    })}
                  </nav>

                  {/* Mobile Auth Actions */}
                  {!authChecked ? null : user ? (
                    <div className="space-y-3 pt-4 border-t border-border/50">
                      <div className="flex items-center gap-3 px-2">
                        <Avatar
                          src={
                            (user.user_metadata?.avatar_url as string | undefined) ||
                            (user.user_metadata?.picture as string | undefined)
                          }
                          alt={getUserDisplayName(user)}
                          fallback={getUserInitials(user)}
                          size="sm"
                          shape={shape}
                          color={color}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {getUserDisplayName(user)}
                          </p>
                          <p className="text-[11px] font-mono text-muted-foreground truncate">
                            Member Workspace
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/dashboard"
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            "h-10 px-3 inline-flex items-center justify-center gap-2 text-xs font-medium border border-border/70 bg-background hover:bg-muted/50 text-foreground transition-colors",
                            shapeClass
                          )}
                        >
                          <LayoutGridIcon className="w-4 h-4" />
                          <span>Dashboard</span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className={cn(
                            "h-10 px-3 inline-flex items-center justify-center gap-2 text-xs font-medium border border-destructive/40 bg-destructive/10 hover:bg-destructive/15 text-destructive transition-colors cursor-pointer",
                            shapeClass
                          )}
                        >
                          <ArrowRightIcon className="w-4 h-4" />
                          <span>Log out</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border/50">
                      <Link
                        href="/login"
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "h-10 px-3 inline-flex items-center justify-center gap-2 text-xs font-medium border border-border/70 bg-background hover:bg-muted/50 text-foreground transition-colors",
                          shapeClass
                        )}
                      >
                        <UserIcon className="w-4 h-4" />
                        <span>Log in</span>
                      </Link>
                      <Link
                        href="/signup"
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "h-10 px-3 inline-flex items-center justify-center gap-2 text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity",
                          shapeClass
                        )}
                      >
                        <span>Sign up</span>
                        <ArrowUpRightIcon className="w-3 h-3" />
                      </Link>
                    </div>
                  )}

                  {/* Mobile Community Links */}
                  <div className="flex flex-col gap-3 pt-4 border-t border-border/50">
                    <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-widest text-center">
                      Community
                    </span>
                    <div className="flex items-center justify-center gap-3">
                      <a
                        href={GITHUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub"
                        className={cn(
                          "h-9 w-9 inline-flex items-center justify-center border border-border/70 bg-background hover:bg-muted/60 text-foreground transition-colors",
                          shapeClass
                        )}
                      >
                        <GithubIcon animate className="w-4 h-4" />
                      </a>
                      <a
                        href={DISCORD_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Discord"
                        className={cn(
                          "h-9 w-9 inline-flex items-center justify-center border border-border/70 bg-background hover:bg-muted/60 text-foreground transition-colors",
                          shapeClass
                        )}
                      >
                        <DiscordIcon animate className="w-4 h-4" />
                      </a>
                      <a
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                        className={cn(
                          "h-9 w-9 inline-flex items-center justify-center border border-border/70 bg-background hover:bg-muted/60 text-foreground transition-colors",
                          shapeClass
                        )}
                      >
                        <LinkedinIcon animate className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>,
              document.body
            )}
        </>
      );
    }
  )
);
Header.displayName = "Header";
