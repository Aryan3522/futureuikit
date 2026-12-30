import Link from "next/link";
import {
  ArrowUpRight,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SessionSync } from "@/app/checkout/session-sync";
import {
  WorkspaceAlert,
  WorkspaceBadge,
  WorkspaceFrameHeader,
  WorkspaceSectionHeader,
  WorkspaceShell,
} from "@/components/internal/workspace-shell";
import { premiumAdmin } from "@/lib/premium/has-access";
import { paymentMode } from "@/lib/premium/mode";
import { permissions, requireOwner, type StaffRole } from "@/lib/premium/staff";
import { getWorkspaceNotifications } from "@/lib/premium/notifications";
import { AccountDirectory } from "./accounts";
import { setTeamRole } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Owner dashboard", robots: { index: false } };
type Member = {
  member_id: string;
  address: string;
  member_role: StaffRole | null;
};
const input =
  "h-10 min-w-0 rounded-[8px] border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:border-foreground transition-colors";
const label =
  "font-mono-label text-[11px] uppercase tracking-wider text-muted-foreground";

function Assignment({ member, owner }: { member: Member; owner: string }) {
  const current = member.member_role;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 px-5 sm:px-6">
      <div className="space-y-1 min-w-0">
        <p className="break-all text-sm font-medium text-foreground">
          {member.address}
        </p>
        <WorkspaceBadge tone={current === "owner" ? "primary" : current ? "success" : "neutral"}>
          {current ?? "Customer"}
        </WorkspaceBadge>
      </div>
      {current === "owner" ? (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="w-4 h-4 text-primary" />
          Protected owner
        </span>
      ) : (
        <details className="w-full sm:w-auto sm:min-w-60">
          <summary className="cursor-pointer text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors sm:text-right">
            {current ? "Manage role" : "Assign role"}
          </summary>
          <form
            action={setTeamRole}
            className="mt-3 grid max-w-sm gap-3 rounded-[8px] border border-border bg-background p-4"
          >
            <input type="hidden" name="actor" value={owner} />
            <input type="hidden" name="subject" value={member.member_id} />
            <input type="hidden" name="previous" value={current ?? ""} />
            <select
              name="role"
              defaultValue=""
              required
              className={input + " cursor-pointer"}
              aria-label={"New role for " + member.address}
            >
              <option value="" disabled>
                Select access
              </option>
              {Object.keys(permissions)
                .filter((role) => role !== current)
                .map((role) => (
                  <option key={role} value={role}>
                    {role[0].toUpperCase() + role.slice(1)}
                  </option>
                ))}
              {current && <option value="remove">Remove staff access</option>}
            </select>
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                name="confirm"
                value="yes"
                required
                className="mt-0.5 accent-foreground"
              />
              <span>I confirm this account and permission change.</span>
            </label>
            <Button
              type="submit"
              variant="solid"
              color="default"
              className="h-10 rounded-[8px] text-xs font-medium"
            >
              Save access
            </Button>
          </form>
        </details>
      )}
    </div>
  );
}

export default async function OwnerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; result?: string; member?: string; page?: string; search?: string }>;
}) {
  const user = await requireOwner();
  const params = await searchParams;
  const email = String(params.email ?? "").trim().slice(0, 254);
  const db = premiumAdmin();
  const directory = (address: string | null) =>
    db.rpc("owner_directory", { p_actor: user.id, p_email: address });
  const [team, match, history, waiting, verification, notifications] = await Promise.all([
    directory(null),
    email ? directory(email) : null,
    db
      .from("site_role_events")
      .select("id,actor_id,subject_id,previous_role,new_role,recorded_at")
      .order("id", { ascending: false })
      .limit(25),
    db
      .from("manual_orders")
      .select("order_id", { count: "exact", head: true })
      .eq("state", "requested"),
    db
      .from("manual_orders")
      .select("order_id", { count: "exact", head: true })
      .eq("state", "verification_pending"),
    getWorkspaceNotifications(user.id, "owner"),
  ]);
  const members: Member[] = team.data ?? [];
  const names = new Map(members.map((m) => [m.member_id, m.address]));

  return (
    <WorkspaceShell>
      <SessionSync account={user.id} />

      <WorkspaceFrameHeader
        activeTab="owner"
        role="owner"
        badgeLabel="Owner"
        ordersBadge={notifications.ordersActionCount}
        reviewsBadge={notifications.reviewsPendingCount}
      />

      <WorkspaceSectionHeader
        title="Owner dashboard"
        description={
          <>
            <span className="break-all font-mono text-xs">{user.email}</span> ·
            Checkout ·{" "}
            <span className="font-mono text-xs text-foreground">
              {paymentMode()}
            </span>
          </>
        }
        actions={
          <Button
            asChild
            variant="solid"
            color="default"
            className="h-10 px-4 rounded-[8px] text-xs font-medium gap-2"
          >
            <Link href="/admin/orders">
              <span>Manage orders</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </Button>
        }
      />

      {/* Direct links to the review queue and team */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {[
          {
            text: "Needs instructions",
            value: waiting.count,
            url: "/admin/orders?state=requested",
          },
          {
            text: "Awaiting verification",
            value: verification.count,
            url: "/admin/orders?state=verification_pending",
          },
          {
            text: "Team members",
            value: team.error ? null : members.length,
            url: "#team",
          },
        ].map((item) => (
          <Link
            key={item.text}
            href={item.url}
            className="group flex items-center justify-between gap-2 px-5 py-4 sm:block sm:space-y-2 sm:p-6 transition-colors hover:bg-muted/50"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={label}>{item.text}</span>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
            <p className="font-display text-3xl font-semibold tabular-nums text-foreground">
              {item.value ?? "—"}
            </p>
          </Link>
        ))}
      </div>

      {params.result && (
        <WorkspaceAlert
          role="status"
          tone={params.result === "saved" ? "success" : "danger"}
        >
          {params.result === "saved"
            ? "Access updated."
            : "Access could not be updated. Refresh the team list and review the account."}
        </WorkspaceAlert>
      )}

      <AccountDirectory owner={user.id} params={params} renderRole={member => <Assignment member={member} owner={user.id} />} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section id="team" className="lg:col-span-8 min-w-0 scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <h2 className="font-display text-xl font-semibold text-foreground">
              Team access
            </h2>
          </div>

          <form
            action="/admin#team"
            className="flex flex-col sm:flex-row gap-2.5 rounded-[12px] border border-border bg-card/40 p-4"
          >
            <input
              type="email"
              name="email"
              required
              maxLength={254}
              defaultValue={email}
              aria-label="Registered email"
              placeholder="Registered email address"
              className={input + " flex-1"}
            />
            <Button
              type="submit"
              variant="solid"
              color="default"
              className="h-10 px-5 rounded-[8px] text-xs font-medium shrink-0"
            >
              Find account
            </Button>
          </form>

          {match && (
            <div className="rounded-[12px] border border-border bg-muted/25 overflow-hidden">
              <div className="px-5 py-3 border-b border-border flex items-center justify-between text-xs">
                <span className={label}>Search result</span>
                <Link
                  href="/admin"
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                >
                  Clear search
                </Link>
              </div>
              {match.error ? (
                <p className="p-5 text-xs text-muted-foreground">
                  Search unavailable.
                </p>
              ) : match.data?.length === 1 ? (
                <Assignment member={match.data[0]} owner={user.id} />
              ) : (
                <p className="p-5 text-xs text-muted-foreground">
                  No unique verified account found. Ask them to sign up and verify their email first.
                </p>
              )}
            </div>
          )}

          <div className="rounded-[12px] border border-border bg-card/40 divide-y divide-border overflow-hidden">
            {team.error ? (
              <div className="p-5">
                <WorkspaceAlert tone="warning">
                  Team directory unavailable.
                </WorkspaceAlert>
              </div>
            ) : (
              members.map((member) => (
                <Assignment key={member.member_id} member={member} owner={user.id} />
              ))
            )}
          </div>
        </section>

        <aside className="lg:col-span-4 h-fit space-y-5 rounded-[12px] border border-border bg-card/40 p-6 sm:p-7 text-sm">
          <div className="space-y-1 pb-4 border-b border-border">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Permissions
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Only you can assign roles. Staff roles never grant premium source access or permission to approve personal orders.
            </p>
          </div>
          <div className="space-y-4">
            {Object.entries(permissions).map(([role, detail]) => (
              <div key={role} className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider font-mono text-foreground">
                  {role}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {detail}.
                </p>
              </div>
            ))}
          </div>
          <p className="pt-4 border-t border-border text-xs text-muted-foreground leading-relaxed">
            Removing a role keeps the customer account and purchases intact.
          </p>
        </aside>
      </div>

      <details className="space-y-4 rounded-xl border border-border bg-card p-5">
        <summary className="cursor-pointer font-medium">Staff role history</summary>
        <div className="rounded-[12px] border border-border bg-card/40 divide-y divide-border overflow-hidden">
          {history.error ? (
            <div className="p-5">
              <WorkspaceAlert tone="warning">
                History unavailable.
              </WorkspaceAlert>
            </div>
          ) : !(history.data ?? []).length ? (
            <p className="p-6 text-xs text-muted-foreground">
              No recent role changes recorded.
            </p>
          ) : (
            (history.data ?? []).map((event) => (
              <div
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6 text-sm"
              >
                <div className="min-w-0 break-all space-y-0.5">
                  <p className="font-medium text-foreground">
                    {names.get(event.subject_id) ?? event.subject_id}
                  </p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    By {names.get(event.actor_id) ?? event.actor_id} ·{" "}
                    {new Date(event.recorded_at).toUTCString()}
                  </p>
                </div>
                <WorkspaceBadge tone="neutral" className="capitalize">
                  {event.previous_role ?? "Customer"} →{" "}
                  {event.new_role ?? "Customer"}
                </WorkspaceBadge>
              </div>
            ))
          )}
        </div>
      </details>
    </WorkspaceShell>
  );
}
