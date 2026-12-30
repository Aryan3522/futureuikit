import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  WorkspaceAlert,
  WorkspaceSectionHeader,
  WorkspaceShell,
} from "@/components/internal/workspace-shell";

export const metadata = {
  title: "Access verification unavailable",
  robots: { index: false },
};

export default function Unavailable() {
  return (
    <WorkspaceShell maxWidth="narrow" className="flex flex-col justify-center min-h-[calc(100vh-120px)]">
      <div className="mx-auto w-full max-w-lg rounded-[12px] border border-border bg-card/40 p-6 sm:p-8 space-y-6">
        <WorkspaceSectionHeader
          title={
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              We couldn’t verify your role
            </h1>
          }
        />
        <WorkspaceAlert tone="warning">
          The permissions service is temporarily unavailable. Try again shortly or contact the site owner.
        </WorkspaceAlert>
        <div>
          <Button
            asChild
            variant="solid"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium"
          >
            <Link href="/dashboard">Return to dashboard</Link>
          </Button>
        </div>
      </div>
    </WorkspaceShell>
  );
}
