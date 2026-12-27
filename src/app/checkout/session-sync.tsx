"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase-ssr/client";

// A background tab can outlive the account that opened this checkout.
export function SessionSync({account}: {account: string}) {
  useEffect(() => {
    const {data} = createClient().auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || (session && session.user.id !== account)) {
        window.location.reload();
      }
    });
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("pageshow", restore);
    };
  }, [account]);
  return null;
}
