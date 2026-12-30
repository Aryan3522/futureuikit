import Link from "next/link";
import { library, premiumAdmin } from "@/lib/premium/has-access";
import { uuid } from "@/lib/premium/manual";
import { inspectUserTokens } from "@/lib/premium/tokens";
import type { StaffRole } from "@/lib/premium/staff";
import { changeAccess } from "./actions";

type Account = {
  member_id: string; address: string; member_role: StaffRole | null; joined: string;
  confirmed: boolean; last_login: string | null; last_activity: string | null;
};
const control = "min-h-10 max-w-full rounded-lg border border-border bg-background px-3 py-2 text-sm hover:border-foreground/40 focus-visible:outline-indigo-500";
const stamp = (date: string | null) => date ? new Date(date).toISOString().slice(0,16).replace("T"," ") + " UTC" : "Never";
function elapsed(date: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 60000));
  return minutes < 60 ? minutes + "m" : minutes < 1440 ? Math.floor(minutes / 60) + "h" : Math.floor(minutes / 1440) + "d";
}

export async function AccountDirectory({ owner, params, renderRole }: {
  owner: string; params: { search?: string; member?: string; page?: string };
  renderRole: (member: Account) => React.ReactNode;
}) {
  const page = Math.max(0, Math.min(50000, parseInt(String(params.page),10) || 0));
  const search = String(params.search ?? "").trim().slice(0,254);
  const member = String(params.member ?? "");
  const db = premiumAdmin();
  const lookup = (query: string, offset: number) => db.rpc("owner_accounts", {
    p_actor: owner, p_search: query, p_page: offset,
  });
  const [result, selected] = await Promise.all([lookup(search,page), uuid.test(member) ? lookup(member,0) : null]);
  if (result.error) return <p role="alert">Account directory unavailable. Staff controls remain below.</p>;
  const accounts = result.data as Account[];
  const current = (selected?.data as Account[] | undefined)?.find(row => row.member_id === member);
  const url = (n: number) => "/admin?" + new URLSearchParams({search,page:String(n)});
  return <section id="accounts" className="space-y-4 scroll-mt-24">
    <div className="space-y-1">
      <h2 className="font-display text-xl font-semibold">Accounts &amp; access</h2>
      <p className="text-sm text-muted-foreground">Select an account to review its library, permissions and tokens.</p>
    </div>
    <form action="/admin" className="flex flex-wrap gap-2">
      <input className={control + " min-w-0 flex-1"} name="search" aria-label="Search accounts" defaultValue={search} placeholder="Email or user ID" />
      <button className={control}>Search</button><Link className={control} href="/admin#accounts">Reset</Link>
    </form>
    {member && !current && <p role="alert">Account unavailable.</p>}
    {current && <div id="access" className="rounded-2xl border border-indigo-500/30 bg-card p-4 sm:p-6 space-y-4 scroll-mt-24 shadow-sm">
      <Link href={url(page)+"#accounts"} className="underline text-xs">Close account</Link>
      {current.confirmed ? renderRole(current) : <p>{current.address} · Unverified</p>}
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer font-medium">Account ID and sign-in details</summary>
        <p className="mt-2 break-all font-mono">{current.member_id}</p>
        <p className="mt-1">Joined {stamp(current.joined)} · Last sign-in {stamp(current.last_login)}</p>
      </details>
      <AccessPanel owner={owner} account={current} />
    </div>}
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_7rem] gap-4 bg-muted/50 px-5 py-3 text-xs font-medium text-muted-foreground">
        <span>Account</span><span>Registered</span><span>Last activity</span><span className="text-right">Access</span>
      </div>
      {!accounts.length && <p className="p-4">No matching accounts.</p>}
      {accounts.slice(0,20).map(a => <Link key={a.member_id} href={url(page)+"&member="+a.member_id+"#access"}
        aria-current={member === a.member_id ? "true" : undefined}
        className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-4 text-xs transition-colors hover:bg-muted/40 aria-[current=true]:bg-indigo-500/5 md:grid-cols-[2fr_1fr_1fr_7rem] md:gap-4 md:px-5">
        <span className="min-w-0 space-y-1">
          <span className="block break-all text-sm font-medium">{a.address || a.member_id}</span>
          <span className="block capitalize text-muted-foreground">{a.confirmed ? a.member_role ?? "Customer" : "Unverified"}</span>
        </span>
        <span className="hidden md:block text-muted-foreground tabular-nums">{stamp(a.joined).split(" ")[0]}</span>
        <span className="col-start-1 row-start-2 md:col-auto md:row-auto text-muted-foreground" title={stamp(a.last_activity)}>
          {a.last_activity ? "Active "+elapsed(a.last_activity)+" ago" : "None recorded"}
        </span>
        <span className="row-span-2 col-start-2 row-start-1 md:col-auto md:row-auto justify-self-end rounded-lg border border-border px-3 py-2 font-medium group-hover:border-indigo-500/50">
          {member === a.member_id ? "Selected" : "Inspect"} ↗
        </span>
      </Link>)}
    </div>
    <p className="text-xs text-muted-foreground">Activity includes sign-ins, orders and source access. Browsing alone is not tracked.</p>
    <div className="flex gap-4 text-sm underline">
      {page > 0 && <Link href={url(page-1)+"#accounts"}>Previous</Link>}
      {accounts.length > 20 && <Link href={url(page+1)+"#accounts"}>Next</Link>}
    </div>
  </section>;
}

async function AccessPanel({ owner, account }: { owner: string; account: Account }) {
  const id = account.member_id;
  const db = premiumAdmin();
  const [owned,tokens,grants,products,log,paused,subscriptions] = await Promise.all([
    library(id).catch(()=>null), inspectUserTokens(id).catch(()=>null),
    db.from("component_grants").select("slug").eq("user_id",id).eq("active",true),
    db.from("premium_components").select("slug,title").eq("active",true).order("title"),
    db.from("owner_access_log").select("operation,target,recorded_at").eq("subject",id).order("id",{ascending:false}).limit(10),
    db.from("access_tokens").select("id").eq("user_id",id).not("paused_at","is",null),
    db.from("subscriptions").select("plan_id,status,expires_at").eq("user_id",id),
  ]);
  if (!owned || !tokens || !grants.data || !products.data || !log.data || !paused.data || !subscriptions.data)
    return <p role="alert">Access details could not be loaded. Refresh to try again.</p>;
  const manage = (operation: string, label: string, target?: string) => owner !== id && account.confirmed && (
    <form action={changeAccess} className="flex flex-wrap items-center gap-3 text-xs">
      <input type="hidden" name="actor" value={owner}/><input type="hidden" name="subject" value={id}/>
      <input type="hidden" name="operation" value={operation}/>
      {target ? <input type="hidden" name="target" value={target}/> :
        <select required name="target" aria-label="Grant component" className={control} defaultValue="">
          <option value="">Choose component</option>
          {products.data.filter(p=>!owned.some(o=>o.slug===p.slug)).map(p=><option key={p.slug} value={p.slug}>{p.title}</option>)}
        </select>}
      <label><input type="checkbox" name="confirm" value="yes" required/> Confirm</label>
      <button className={control}>{label}</button>
    </form>);
  return <div className="space-y-4 text-sm">
    <details className="rounded-xl border border-border bg-muted/20 p-4">
      <summary className="cursor-pointer font-medium">Unlocked components ({owned.length})</summary>
      <div className="mt-3 flex flex-wrap gap-2">
        {owned.map(x => <Link key={x.slug} href={"/components/"+x.slug} className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs hover:underline">
          {products.data.find(p=>p.slug===x.slug)?.title ?? x.slug}
        </Link>)}
        {!owned.length && <span className="text-muted-foreground">No premium access yet.</span>}
      </div>
    </details>
    {subscriptions.data.map((s,i)=><p key={i}>{s.plan_id} · {s.status} · {s.expires_at ? stamp(s.expires_at) : "No expiry"}</p>)}
    {owner !== id && <p className="text-xs text-muted-foreground">A grant unlocks one source delivery. The token is issued when the user opens their dashboard or requests source. Withdrawing and restoring access does not reset usage.</p>}
    {manage("grant","Grant single-use access")}
    {grants.data.map(g=><div key={g.slug}>{manage("withdraw","Withdraw grant · "+g.slug,g.slug)}</div>)}
    <h3 className="font-medium">Delivery tokens ({tokens.length})</h3>
    <p className="text-xs text-muted-foreground">Pausing blocks redemption of this token. Purchases and other entitlements remain intact. Resuming does not reset usage or extend expiry.</p>
    {tokens.map(t=>{
      const held = paused.data.some(p=>p.id===t.id);
      return <div key={t.id} className="rounded-lg border border-border p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium">{t.slug ?? "All components"}</span>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs capitalize">{held ? "Paused" : t.status}</span>
        </div>
        <p className="text-xs text-muted-foreground">{t.downloadsUsed} / {t.maxDownloads ?? "unlimited"} uses · {t.expiresAt ? "Expires "+stamp(t.expiresAt) : "No scheduled expiry"}</p>
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">Token details</summary>
          <p className="mt-2 break-all font-mono">{t.tokenPreview}</p>
          <p className="mt-1 capitalize">{t.sourceType.replaceAll("_"," ")} · Issued {stamp(t.createdAt)} · Last use {stamp(t.lastUsedAt)}</p>
        </details>
        {held ? manage("resume","Resume token",t.id) : t.status==="active" && manage("pause","Pause token",t.id)}
      </div>;
    })}
    <details><summary className="cursor-pointer">Recent access changes</summary>
      {log.data.map(e=><p key={e.recorded_at} className="text-xs break-all">{stamp(e.recorded_at)} · {e.operation} · {e.target}</p>)}
    </details>
  </div>;
}
