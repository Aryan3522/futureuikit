-- Apply after schema.sql, access.sql and checkout-orders.sql, before deploying the route.
begin;
create table public.premium_source_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  component text not null references public.premium_components(slug),
  release_id text not null,
  action text not null check (action in ('view', 'download')),
  order_id uuid references public.checkout_orders(id),
  grant_type text not null check (grant_type in ('single','yearly','legacy')),
  recorded_at timestamptz not null default clock_timestamp(),
  browser_confirmed_at timestamptz,
  check ((grant_type='legacy') = (order_id is null))
);
create index source_by_order on public.premium_source_events(order_id, recorded_at);
create index source_by_account on public.premium_source_events(user_id, recorded_at);
alter table public.premium_source_events enable row level security;
revoke all on public.premium_source_events from public, anon, authenticated, service_role;
grant select, insert, update(browser_confirmed_at) on public.premium_source_events to service_role;

-- Recheck after fetching the files. Charge access to a permanent entitlement
-- before a pass so already-owned components do not count against a new pass.
create function public.record_source_access(
  p_user uuid, p_slug text, p_release text, p_action text, p_allow_test boolean
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  selected_order uuid;
  grant_kind text;
  event_id uuid;
begin
  if not exists(select 1 from public.premium_components where slug=p_slug and active) then
    return null;
  end if;

  if exists (select 1 from public.purchases where user_id=p_user and slug=p_slug) then
    grant_kind := 'legacy';
  else
    select id, case when slug=p_slug then 'single' else 'yearly' end
    into selected_order, grant_kind
    from public.checkout_orders
    where user_id=p_user and status='paid' and paid_at is not null
      and payment_id is not null and provider_order is not null
      and (mode='live' or (mode='test' and p_allow_test))
      and (slug=p_slug or (plan_id='yearly' and
        ((paid_at at time zone 'UTC') + interval '1 year') > (now() at time zone 'UTC')))
    order by (mode='live') desc, (slug is not null) desc, paid_at asc, id
    limit 1 for share;

    if selected_order is null then
      if not public.has_premium_access(p_user,p_slug) then return null; end if;
      grant_kind := 'legacy';
    end if;
  end if;

  insert into public.premium_source_events(user_id,component,release_id,action,order_id,grant_type)
    values(p_user,p_slug,p_release,p_action,selected_order,grant_kind)
    returning id into event_id;
  return event_id;
end;
$$;
revoke execute on function public.record_source_access(uuid,text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.record_source_access(uuid,text,text,text,boolean) to service_role;
commit;
