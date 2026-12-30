"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/internal/auth-shell";
import { createClient } from "@/lib/supabase-ssr/client";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
} from "@/icons";

type RecoveryStatus = "checking" | "ready" | "invalid" | "updated";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasExpiredParam = searchParams.get("error") === "expired";

  const [status, setStatus] = useState<RecoveryStatus>("checking");
  const effectiveStatus: RecoveryStatus = hasExpiredParam ? "invalid" : status;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hasExpiredParam) return;

    let active = true;
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
        setStatus("ready");
      }
    });

    supabase.auth.getUser().then(({ data, error: userError }) => {
      if (!active) return;
      if (data.user && !userError) {
        setStatus("ready");
      } else {
        setStatus((prev) => (prev === "ready" ? prev : "invalid"));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hasExpiredParam]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
      toast.error("Could not update password", { description: error.message });
      return;
    }

    setStatus("updated");
    toast.success("Password updated", {
      description: "You can now use your new password to sign in.",
    });
  }

  return (
    <AuthShell
      title={
        effectiveStatus === "updated"
          ? "Password updated"
          : effectiveStatus === "invalid"
            ? "Link expired"
            : "Set new password"
      }
      subtitle={
        effectiveStatus === "updated"
          ? "Your account password has been changed."
          : effectiveStatus === "invalid"
            ? "This recovery link is invalid or has expired."
            : "Choose a strong new password for your account."
      }
      hideOAuth
      editorialHeadline={
        <>
          Back in your workspace,{" "}
          <span className="text-primary font-normal">
            right where you left off.
          </span>
        </>
      }
      editorialDescription="Update your password to regain full access to your Future UI Pro license, saved components, and access tokens."
      footerPrompt={
        effectiveStatus === "invalid" ? (
          <>
            New here?{" "}
            <Link
              href="/signup"
              className="font-medium text-foreground hover:text-primary underline underline-offset-4 transition-colors"
            >
              Create an account
            </Link>
          </>
        ) : (
          <>
            Need to sign in?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground hover:text-primary underline underline-offset-4 transition-colors"
            >
              Back to log in
            </Link>
          </>
        )
      }
    >
      {effectiveStatus === "checking" && (
        <div className="space-y-4" aria-live="polite">
          <div className="h-11 rounded-[8px] border border-border bg-muted/40 animate-pulse" />
          <div className="h-11 rounded-[8px] border border-border bg-muted/40 animate-pulse" />
          <p className="text-xs text-muted-foreground">
            Verifying your recovery link…
          </p>
        </div>
      )}

      {effectiveStatus === "invalid" && (
        <div className="space-y-4">
          <div
            role="alert"
            className="p-3 rounded-[8px] border border-destructive/40 dark:border-red-400/40 bg-destructive/10 dark:bg-red-500/10 text-xs text-destructive dark:text-red-400"
          >
            Please request a new password reset link to continue.
          </div>
          <Button
            type="button"
            variant="solid"
            color="default"
            onClick={() => router.push("/login?view=forgot")}
            className="w-full h-11 rounded-[8px] text-sm font-medium gap-2"
          >
            <span>Request new link</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            color="default"
            onClick={() => router.push("/login")}
            className="w-full h-11 rounded-[8px] text-sm font-medium gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Back to log in</span>
          </Button>
        </div>
      )}

      {effectiveStatus === "updated" && (
        <div className="space-y-4">
          <div
            role="status"
            className="p-3 rounded-[8px] border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2"
          >
            <CheckCircle2Icon className="w-4 h-4 shrink-0" />
            <span>Your password has been updated successfully.</span>
          </div>
          <Button
            type="button"
            variant="solid"
            color="default"
            onClick={() => router.push("/dashboard")}
            className="w-full h-11 rounded-[8px] text-sm font-medium gap-2"
          >
            <span>Continue to dashboard</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Button>
        </div>
      )}

      {effectiveStatus === "ready" && (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-medium text-foreground"
              >
                New password
              </label>
              <span className="text-[11px] font-mono-label text-muted-foreground">
                Min. 6 characters
              </span>
            </div>
            <div className="relative">
              <Input
                id="reset-new-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter a new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoFocus
                autoComplete="new-password"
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

          <div className="space-y-2">
            <label
              htmlFor="reset-confirm-password"
              className="block text-xs font-medium text-foreground"
            >
              Confirm password
            </label>
            <div className="relative">
              <Input
                id="reset-confirm-password"
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                variant="outline"
                color="default"
                className="h-11 px-3 pr-10 rounded-[8px] bg-transparent border-border focus-visible:border-foreground"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {showConfirm ? (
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
            <span>{loading ? "Updating password..." : "Update password"}</span>
            {!loading && <ArrowRightIcon className="w-4 h-4" />}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
