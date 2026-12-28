begin;
create table public.checkout_orders (
  id uuid primary key default gen_random_uuid(),
  mode text not null default 'test' check (mode in ('test','live')),
  user_id uuid not null references auth.users(id),
  slug text references public.premium_components(slug),
  plan_id text references public.plans(id),
  amount integer not null check (amount > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  provider_order text unique,
  payment_id text unique,
  status text not null default 'pending' check (status in ('pending','paid','refunded','failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  check (num_nonnulls(slug,plan_id) = 1 and (plan_id is null or plan_id = 'yearly'))
);
alter table public.checkout_orders enable row level security;
revoke all on public.checkout_orders from public, anon, authenticated;
revoke all on public.checkout_orders from service_role;
grant select, insert, update on public.checkout_orders to service_role;
create unique index checkout_pending on public.checkout_orders
  (mode, user_id, coalesce(slug,'@yearly')) where status = 'pending';
commit;
