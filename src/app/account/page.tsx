import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-ssr/server";
import { SignOutButton } from "./sign-out-button";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const nickname =
    (typeof meta.nickname === "string" && meta.nickname.trim()) ||
    (typeof meta.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta.name === "string" && meta.name.trim()) ||
    "Builder";

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-semibold">Account</h1>
      <p className="text-sm text-muted-foreground">Signed in as {nickname}</p>
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard?section=preferences"
          className="h-10 px-4 inline-flex items-center justify-center rounded-[8px] border border-border bg-background hover:bg-muted/50 text-xs font-medium text-foreground transition-colors"
        >
          Manage Nickname &amp; Settings
        </Link>
        <SignOutButton />
      </div>
    </main>
  );
}
