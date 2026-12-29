"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase-ssr/client";

export function SignOutButton() {
  return (
    <Button
      variant="outline"
      onClick={async () => {
        try {
          const { error } = await createClient().auth.signOut({scope:"local"});
          if (error) throw error;
          toast.success("Signed out");
          window.location.replace("/login");
        } catch {
          toast.error("Sign out failed", {
            description: "Check your connection and retry.",
          });
        }
      }}
    >
      Sign out
    </Button>
  );
}

