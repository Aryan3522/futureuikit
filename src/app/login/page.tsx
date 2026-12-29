"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { checkoutReturn } from "@/lib/premium/return-path";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/internal/auth-shell";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase-ssr/client";
import { ArrowRightIcon, EyeIcon, EyeOffIcon } from "@/icons";

function AuthRedirectToast() {
  const searchParams = useSearchParams();
  const shownRef = useRef(false);

  useEffect(() => {
    if (shownRef.current) return;
    if (searchParams.get("reason") === "auth-required") {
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
  }, [searchParams]);

  return null;
}

export default function LoginPage() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

  return (
    <AuthShell
      title="Log in"
      subtitle="Continue with Google or enter your email below."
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
        <AuthRedirectToast />
      </Suspense>

      <form onSubmit={onSubmit} className="space-y-4">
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
          <label
            htmlFor="login-password"
            className="block text-xs font-medium text-foreground"
          >
            Password
          </label>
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
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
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
            className="p-3 rounded-[8px] border border-destructive/40 bg-destructive/10 text-xs text-destructive"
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
      </form>
    </AuthShell>
  );
}
