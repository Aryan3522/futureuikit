"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { checkoutReturn } from "@/lib/premium/return-path";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/internal/auth-shell";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase-ssr/client";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
} from "@/icons";

function AuthRedirectParams({ onOpenForgot }: { onOpenForgot: () => void }) {
  const searchParams = useSearchParams();
  const shownRef = useRef(false);
  const viewHandledRef = useRef(false);

  useEffect(() => {
    if (!shownRef.current && searchParams.get("reason") === "auth-required") {
      shownRef.current = true;
      toast.warning("Login required", {
        id: "auth-required",
        description: "Please login first to access your dashboard.",
      });
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.delete("reason");
        window.history.replaceState(null, "", url);
      }
    }

    if (!viewHandledRef.current && searchParams.get("view") === "forgot") {
      viewHandledRef.current = true;
      onOpenForgot();
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.delete("view");
        window.history.replaceState(null, "", url);
      }
    }
  }, [searchParams, onOpenForgot]);

  return null;
}

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function switchMode(nextMode: "login" | "forgot") {
    setMode(nextMode);
    setError(null);
    setResetMessage(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      toast.error("Sign in failed", { description: error.message });
      return;
    }
    toast.success("Signed in", { description: "Redirecting to your workspace…" });
    window.location.replace(checkoutReturn(new URLSearchParams(window.location.search)));
  }

  async function onResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    setLoading(true);
    setError(null);
    setResetMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      toast.error("Reset link failed", { description: error.message });
      return;
    }
    const msg = `If an account exists for ${trimmedEmail}, we've sent a password reset link. Check your inbox and spam folder.`;
    setResetMessage(msg);
    toast.success("Reset link sent", {
      description: "Check your email to set a new password.",
    });
  }

  const isForgot = mode === "forgot";

  return (
    <AuthShell
      title={isForgot ? "Reset password" : "Log in"}
      subtitle={
        isForgot
          ? "Enter your email and we'll send you a secure recovery link."
          : "Continue with Google or enter your email below."
      }
      hideOAuth={isForgot}
      editorialHeadline={
        <>
          Interfaces built to be owned,{" "}
          <span className="text-primary font-normal">
            crafted to feel effortless.
          </span>
        </>
      }
      editorialDescription="Sign in to manage your Future UI Pro license, unlock flagship modules, and sync components across your Next.js & React 19 repositories."
      footerPrompt={
        <>
          New here?{" "}
          <Link
            href="/signup"
            className="font-medium text-foreground hover:text-primary underline underline-offset-4 transition-colors"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <AuthRedirectParams onOpenForgot={() => switchMode("forgot")} />
      </Suspense>

      <AnimatePresence mode="wait" initial={false}>
        {isForgot ? (
          <motion.form
            key="forgot-form"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onSubmit={onResetSubmit}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label
                htmlFor="forgot-email"
                className="block text-xs font-medium text-foreground"
              >
                Email
              </label>
              <Input
                id="forgot-email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                autoComplete="email"
                variant="outline"
                color="default"
                className="h-11 px-3 rounded-[8px] bg-transparent border-border focus-visible:border-foreground"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-[8px] border border-destructive/40 dark:border-red-400/40 bg-destructive/10 dark:bg-red-500/10 text-xs text-destructive dark:text-red-400"
              >
                {error}
              </div>
            )}

            {resetMessage && (
              <div
                role="status"
                className="p-3 rounded-[8px] border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2"
              >
                <CheckCircle2Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{resetMessage}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="solid"
              color="default"
              disabled={loading}
              className="w-full h-11 rounded-[8px] text-sm font-medium gap-2 mt-2"
            >
              <span>
                {loading
                  ? "Sending link..."
                  : resetMessage
                    ? "Send link again"
                    : "Send reset link"}
              </span>
              {!loading && <ArrowRightIcon className="w-4 h-4" />}
            </Button>

            <Button
              type="button"
              variant="ghost"
              color="default"
              onClick={() => switchMode("login")}
              className="w-full h-11 rounded-[8px] text-sm font-medium gap-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Back to log in</span>
            </Button>
          </motion.form>
        ) : (
          <motion.form
            key="login-form"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onSubmit={onSubmit}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-foreground"
              >
                Email
              </label>
              <Input
                id="login-email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                variant="outline"
                color="default"
                className="h-11 px-3 rounded-[8px] bg-transparent border-border focus-visible:border-foreground"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-foreground"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-xs font-medium text-muted-foreground hover:text-primary underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  variant="outline"
                  color="default"
                  className="h-11 px-3 pr-10 rounded-[8px] bg-transparent border-border focus-visible:border-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOffIcon className="w-4 h-4" />
                  ) : (
                    <EyeIcon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-[8px] border border-destructive/40 dark:border-red-400/40 bg-destructive/10 dark:bg-red-500/10 text-xs text-destructive dark:text-red-400"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="solid"
              color="default"
              disabled={loading}
              className="w-full h-11 rounded-[8px] text-sm font-medium gap-2 mt-2"
            >
              <span>{loading ? "Signing in..." : "Continue with Email"}</span>
              {!loading && <ArrowRightIcon className="w-4 h-4" />}
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}
