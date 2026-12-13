-- Future UI: premium access schema (DRAFT for review, do not run before approval)
-- Prices are stored per currency. Purchases and subscriptions are written only
-- by the server (service_role) or manually in the dashboard, never by the browser.

create table if not exists public.premium_components (
  slug   text primary key,
  title  text not null,
  active boolean not null default true
);

create table if not exists public.component_prices (
  slug     text not null references public.premium_components(slug) on delete cascade,
  currency text not null check (currency = upper(currency) and char_length(currency) = 3),
  amount   numeric(12,2) not null check (amount >= 0),
  primary key (slug, currency)
);

create table if not exists public.plans (
  id       text primary key,                       -- e.g. 'yearly', 'all-access'
  name     text not null,
  kind     text not null check (kind in ('monthly','yearly','lifetime_bundle')),
  active   boolean not null default true
);

create table if not exists public.plan_prices (
  plan_id  text not null references public.plans(id) on delete cascade,
  currency text not null check (currency = upper(currency) and char_length(currency) = 3),
  amount   numeric(12,2) not null check (amount >= 0),
  primary key (plan_id, currency)
);

-- One-time purchases: permanent access to one component.
create table if not exists public.purchases (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  slug        text not null references public.premium_components(slug),
  currency    text not null,
  amount_paid numeric(12,2) not null,
  created_at  timestamptz not null default now(),
  unique (user_id, slug)
);

-- Plans: access to all premium components until expires_at.
create table if not exists public.subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  plan_id    text not null references public.plans(id),
  starts_at  timestamptz not null default now(),
  expires_at timestamptz,                          -- null = never expires (lifetime bundle)
  status     text not null default 'active' check (status in ('active','expired','cancelled'))
);

create index if not exists purchases_user_idx on public.purchases(user_id);
create index if not exists subscriptions_user_idx on public.subscriptions(user_id);

-- Row Level Security
alter table public.premium_components enable row level security;
alter table public.component_prices   enable row level security;
alter table public.plans              enable row level security;
alter table public.plan_prices        enable row level security;
alter table public.purchases          enable row level security;
alter table public.subscriptions      enable row level security;

-- Catalog and prices: readable by everyone.
create policy "catalog readable" on public.premium_components for select using (true);
create policy "prices readable"  on public.component_prices   for select using (true);
create policy "plans readable"   on public.plans              for select using (true);
create policy "plan prices readable" on public.plan_prices    for select using (true);

-- Users can read only their own purchases and subscriptions.
create policy "own purchases" on public.purchases
  for select using (auth.uid() = user_id);
create policy "own subscriptions" on public.subscriptions
  for select using (auth.uid() = user_id);

-- No insert/update/delete policies on any table: the browser cannot write.
-- The server (service_role key, never NEXT_PUBLIC) or the dashboard writes rows.

-- Access check helper (server can also call it with the service role).
create or replace function public.has_premium_access(p_user uuid, p_slug text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.purchases where user_id = p_user and slug = p_slug)
      or exists (select 1 from public.subscriptions
                 where user_id = p_user and status = 'active'
                   and (expires_at is null or expires_at > now()));
$$;
revoke all on function public.has_premium_access(uuid, text) from public, anon, authenticated;