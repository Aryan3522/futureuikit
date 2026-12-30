"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/internal/auth-shell";
import { createClient } from "@/lib/supabase-ssr/client";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
} from "@/icons";

export default function SignupPage() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const trimmedNickname = nickname.trim();
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        data: trimmedNickname
          ? { nickname: trimmedNickname, full_name: trimmedNickname }
          : undefined,
      },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      toast.error("Sign up failed", { description: error.message });
      return;
    }
    if (data.user && data.user.identities?.length === 0) {
      const msg = "An account with this email already exists. Log in or use Google.";
      setError(msg);
      toast.error("Account already exists", { description: msg });
      return;
    }
    if (data.session) {
      toast.success("Account created", { description: "Welcome to Future UI!" });
      router.push("/dashboard");
      router.refresh();
    } else {
      const msg = "Check your email to confirm your account.";
      setMessage(msg);
      toast.success("Confirmation email sent", { description: msg });
    }
  }

  return (
    <AuthShell
      title="Create an account"
      subtitle="Continue with Google or register with your email."
      editorialHeadline={
        <>
          Start shipping faster,{" "}
          <span className="text-primary font-normal">
            with code that stays yours.
          </span>
        </>
      }
      editorialDescription="Create your Future UI account to save components, unlock flagship templates and 3D scenes, and manage your workspace license in one place."
      footerPrompt={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground hover:text-primary underline underline-offset-4 transition-colors"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="signup-nickname"
              className="block text-xs font-medium text-foreground"
            >
              Nickname
            </label>
            <span className="text-[11px] font-mono-label text-muted-foreground">
              What should we call you?
            </span>
          </div>
          <Input
            id="signup-nickname"
            type="text"
            placeholder="e.g. Aryan"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={32}
            autoComplete="nickname"
            variant="outline"
            color="default"
            className="h-11 px-3 rounded-[8px] bg-transparent border-border focus-visible:border-foreground"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="signup-email"
            className="block text-xs font-medium text-foreground"
          >
            Email
          </label>
          <Input
            id="signup-email"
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
              htmlFor="signup-password"
              className="block text-xs font-medium text-foreground"
            >
              Password
            </label>
            <span className="text-[11px] font-mono-label text-muted-foreground">
              Min. 6 characters
            </span>
          </div>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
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
            className="p-3 rounded-[8px] border border-destructive/40 dark:border-red-400/40 bg-destructive/10 dark:bg-red-500/10 text-xs text-destructive dark:text-red-400"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="p-3 rounded-[8px] border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2"
          >
            <CheckCircle2Icon className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <Button
          type="submit"
          variant="solid"
          color="default"
          disabled={loading}
          className="w-full h-11 rounded-[8px] text-sm font-medium gap-2 mt-2"
        >
          <span>{loading ? "Creating account..." : "Create account"}</span>
          {!loading && <ArrowRightIcon className="w-4 h-4" />}
        </Button>
      </form>
    </AuthShell>
  );
}
