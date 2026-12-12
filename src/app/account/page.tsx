import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-ssr/server";
import { SignOutButton } from "./sign-out-button";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-semibold">Account</h1>
      <p className="text-sm text-muted-foreground">Signed in as {user.email}</p>
      <SignOutButton />
    </main>
  );
}