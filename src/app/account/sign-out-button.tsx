"use client";

import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase-ssr/client";

export function SignOutButton() {
  const {toast} = useToast();
  return (
    <Button
      variant="outline"
      onClick={async () => {
        try {
          const { error } = await createClient().auth.signOut({scope:"local"});
          if (error) throw error;
          window.location.replace("/login");
        } catch {
          toast({title:"Sign out failed. Check your connection and retry."});
        }
      }}
    >
      Sign out
    </Button>
  );
}

