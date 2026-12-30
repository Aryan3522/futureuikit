"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase-ssr/client";
import { cn } from "@/lib/utils";

export function SignOutButton({
  tone = "default",
  label = "Log out",
  className,
}: {
  tone?: "default" | "danger";
  label?: string;
  className?: string;
}) {
  const [signingOut, setSigningOut] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      color="default"
      disabled={signingOut}
      className={cn(
        "h-10 px-4 rounded-[8px] text-xs font-medium shrink-0",
        tone === "danger" &&
          "border-destructive/40 dark:border-red-400/40 text-destructive dark:text-red-400 hover:bg-destructive/10 dark:hover:bg-red-500/10",
        className
      )}
      onClick={async () => {
        setSigningOut(true);
        try {
          const { error } = await createClient().auth.signOut({ scope: "local" });
          if (error) throw error;
          toast.success("Signed out");
          window.location.replace("/login");
        } catch {
          setSigningOut(false);
          toast.error("Sign out failed", {
            description: "Check your connection and retry.",
          });
        }
      }}
    >
      {signingOut ? "Signing out..." : label}
    </Button>
  );
}
