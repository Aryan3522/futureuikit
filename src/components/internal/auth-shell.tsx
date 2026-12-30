"use client";

import React from "react";
import { toast } from "sonner";
import { checkoutReturn } from "@/lib/premium/return-path";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { createClient } from "@/lib/supabase-ssr/client";

function GoogleGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4 shrink-0">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

interface AuthShellProps {
  title: string;
  subtitle: string;
  editorialHeadline: React.ReactNode;
  editorialDescription: string;
  footerPrompt: React.ReactNode;
  hideOAuth?: boolean;
  children: React.ReactNode;
}

/**
 * Shared asymmetric two-column layout for login, signup, and password recovery pages.
 */
export function AuthShell({
  title,
  subtitle,
  editorialHeadline,
  editorialDescription,
  footerPrompt,
  hideOAuth = false,
  children,
}: AuthShellProps) {
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const [googleError, setGoogleError] = React.useState<string | null>(null);

  async function signInWithGoogle() {
    setGoogleLoading(true);
    setGoogleError(null);
    const supabase = createClient();
    const params = new URLSearchParams(window.location.search);
    const checkout = checkoutReturn(params) !== "/dashboard";
    const intent = checkout ? params.get("checkout") + ":" + (params.get("plan") === "yearly" ? "yearly" : "single") : "";
    document.cookie = "checkout_intent=" + intent + "; Path=/auth/callback; SameSite=Lax; Max-Age=" + (checkout ? 900 : 0);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + "/auth/callback",
      },
    });
    // On success the browser leaves for Google, so only errors need handling.
    if (error) {
      setGoogleError(error.message);
      toast.error("Google sign-in failed", { description: error.message });
      setGoogleLoading(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-[calc(100vh-64px)] w-full grid grid-cols-1 lg:grid-cols-2 bg-background">
        {/* Left Editorial Column — Architectural Brand Surface */}
        <section className="hidden lg:flex flex-col justify-between p-12 border-r border-border/60 bg-muted/25 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(hsl(var(--foreground) / 0.04) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground) / 0.04) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />

          <div className="relative z-10">
            <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Member Workspace
            </span>
          </div>

          <div className="relative z-10 max-w-md space-y-8">
            <h2 className="font-display text-4xl xl:text-5xl font-light tracking-tight leading-[1.08] text-foreground">
              {editorialHeadline}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {editorialDescription}
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-6 pt-8 border-t border-border/60 max-w-md">
            <div className="space-y-1">
              <span className="font-mono-label text-xs text-foreground font-semibold">
                100%
              </span>
              <p className="text-xs text-muted-foreground">Source owned</p>
            </div>
            <div className="space-y-1">
              <span className="font-mono-label text-xs text-foreground font-semibold">
                10 × 6
              </span>
              <p className="text-xs text-muted-foreground">Colors &amp; themes</p>
            </div>
            <div className="space-y-1">
              <span className="font-mono-label text-xs text-foreground font-semibold">
                React 19
              </span>
              <p className="text-xs text-muted-foreground">Tailwind CSS 4</p>
            </div>
          </div>
        </section>

        {/* Right Auth Column — Clean, Uncluttered Form Canvas */}
        <section className="flex flex-col justify-center px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="w-full max-w-[380px] mx-auto space-y-8"
          >
            {/* Header */}
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>

            {!hideOAuth && (
              <>
                {/* Google One-Click Button */}
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={googleLoading}
                  className="w-full h-11 px-4 rounded-[8px] border border-border bg-background hover:bg-muted/50 hover:border-foreground/30 active:scale-[0.99] transition-all duration-150 flex items-center justify-center gap-3 text-sm font-medium text-foreground cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <GoogleGlyph />
                  <span>{googleLoading ? "Redirecting..." : "Continue with Google"}</span>
                </button>
                {googleError && (
                  <div
                    role="alert"
                    className="p-3 rounded-[8px] border border-destructive/40 dark:border-red-400/40 bg-destructive/10 dark:bg-red-500/10 text-xs text-destructive dark:text-red-400"
                  >
                    {googleError}
                  </div>
                )}

                {/* Minimal Hairline Separator */}
                <div className="flex items-center gap-4">
                  <span className="h-px flex-1 bg-border/70" />
                  <span className="font-mono-label text-[11px] uppercase tracking-widest text-muted-foreground">
                    or
                  </span>
                  <span className="h-px flex-1 bg-border/70" />
                </div>
              </>
            )}

            {children}

            {/* Footer */}
            <div className="pt-6 border-t border-border/60 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
              <span>{footerPrompt}</span>
              <div className="flex items-center gap-3">
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  Terms
                </Link>
                <Link href="/privacy" className="hover:text-foreground transition-colors">
                  Privacy
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
    </MotionConfig>
  );
}
