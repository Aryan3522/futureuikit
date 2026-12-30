-- Apply once AFTER access-tokens.sql. No existing orders are rewritten.
begin;
alter table public.checkout_orders drop constraint checkout_orders_mode_check,
  add constraint checkout_orders_mode_check check (mode in ('test','live','manual'));

create table public.manual_orders (
  order_id uuid primary key references public.checkout_orders(id),
  email text not null,
  product text not null references public.premium_components(slug),
  state text not null default 'requested' check (state in
    ('requested','awaiting_payment','verification_pending','approved','rejected','cancelled','expired','refunded')),
  payment_url text unique check (payment_url ~ '^https://rzp[.]io/(rzp|i|l)/[a-zA-Z0-9_-]{3,100}$'),
  upi_id text check (upi_id ~ '^[a-zA-Z0-9._-]{2,100}@[a-zA-Z0-9.-]{2,64}$'),
  refund_reference text unique,
  updated_at timestamptz not null default now(),
  check (num_nonnulls(payment_url,upi_id)<=1)
);
create table public.manual_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.manual_orders(order_id),
  actor uuid not null references auth.users(id),
  state text not null,
  recorded_at timestamptz not null default clock_timestamp()
);
create index manual_events_history on public.manual_order_events(order_id,recorded_at);
alter table public.manual_orders enable row level security;
alter table public.manual_order_events enable row level security;
revoke all on public.manual_orders, public.manual_order_events from public, anon, authenticated, service_role;
grant select,insert,update on public.manual_orders to service_role;
grant select,insert on public.manual_order_events to service_role;

-- Serialize new reservations across providers, including during a mode switch.
create function public.reserve_checkout_once() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.mode = 'test' or new.status <> 'pending' then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  if exists(select 1 from public.checkout_orders o where o.user_id=new.user_id
      and o.mode in ('live','manual') and (
        (o.status='pending' and (o.slug=new.slug or o.plan_id='yearly' or new.plan_id='yearly'))
        or (o.status='paid' and (o.slug=new.slug or (o.plan_id='yearly' and
          (o.paid_at at time zone 'UTC') + interval '1 year' > (now() at time zone 'UTC'))))
      )) or exists(select 1 from public.premium_library(new.user_id) l
        where l.slug=new.slug or l.plan_kind is not null)
  then raise unique_violation using message='Open order or active entitlement'; end if;
  return new;
end;
$$;
create trigger reserve_checkout_once before insert on public.checkout_orders
for each row execute function public.reserve_checkout_once();

create function public.request_manual_order(p_user uuid,p_email text,p_slug text,p_kind text,p_amount integer)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  price integer;
  ref uuid;
begin
  if not public.source_delivery_ready() or p_kind not in ('single','yearly') or
    not exists(select 1 from public.premium_components where slug=p_slug and active)
  then raise exception 'Unavailable'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
  select id into ref from public.checkout_orders where mode='manual' and user_id=p_user
    and status='pending' and ((p_kind='single' and slug=p_slug) or (p_kind='yearly' and plan_id='yearly'));
  if found then return ref; end if;
  if p_kind='single' then
    select (amount*100)::integer into price from public.component_prices where slug=p_slug and currency='INR';
  else
    select (pp.amount*100)::integer into price from public.plan_prices pp join public.plans p on p.id=pp.plan_id
      where p.id='yearly' and p.active and p.kind='yearly' and pp.currency='INR';
  end if;
  if price is null or price<=0 or price is distinct from p_amount then raise exception 'Price changed'; end if;
  insert into public.checkout_orders(mode,user_id,slug,plan_id,amount)
    values('manual',p_user,case when p_kind='single' then p_slug end,case when p_kind='yearly' then 'yearly' end,price)
    returning id into ref;
  insert into public.manual_orders(order_id,email,product) values(ref,p_email,p_slug);
  insert into public.manual_order_events(order_id,actor,state) values(ref,p_user,'requested');
  return ref;
end;
$$;

create or replace function public.access_token_entitlement_active(
  p_token public.access_tokens,
  p_allow_test boolean
) returns boolean
language sql stable security invoker set search_path = ''
as $$
  select case
    when p_token.revoked_at is not null then false
    when (p_token.scope = 'single') is distinct from
      (p_token.source_type in ('single_order', 'legacy_purchase')) then false
    when p_token.scope = 'single' and p_token.max_downloads is distinct from 1 then false
    when p_token.source_type = 'single_order' then exists (
      select 1 from public.checkout_orders o
      where o.id = p_token.order_id
        and o.user_id = p_token.user_id
        and o.slug = p_token.slug
        and o.status = 'paid'
        and o.paid_at is not null
        and o.payment_id is not null
        and (
          (o.mode = 'manual' and exists (
            select 1 from public.manual_orders m where m.order_id = o.id and m.state = 'approved'
          )) or (o.provider_order is not null and
            (o.mode = 'live' or (o.mode = 'test' and p_allow_test)))
        )
    )
    when p_token.source_type = 'yearly_order' then exists (
      select 1 from public.checkout_orders o
      where o.id = p_token.order_id
        and o.user_id = p_token.user_id
        and o.plan_id = 'yearly'
        and o.status = 'paid'
        and o.paid_at is not null
        and o.payment_id is not null
        and (
          (o.mode = 'manual' and exists (
            select 1 from public.manual_orders m where m.order_id = o.id and m.state = 'approved'
          )) or (o.provider_order is not null and
            (o.mode = 'live' or (o.mode = 'test' and p_allow_test)))
        )
        and ((o.paid_at at time zone 'UTC') + interval '1 year') > (now() at time zone 'UTC')
    )
    when p_token.source_type = 'legacy_purchase' then exists (
      select 1 from public.purchases b
      where b.user_id = p_token.user_id
        and b.slug = p_token.slug
    )
    when p_token.source_type = 'legacy_subscription' then exists (
      select 1 from public.subscriptions s
      join public.plans p on p.id = s.plan_id
      where s.id = p_token.subscription_id
        and s.user_id = p_token.user_id
        and p.kind in ('monthly','yearly','lifetime_bundle')
        and s.status = 'active'
        and s.starts_at <= now()
        and (s.expires_at is null or s.expires_at > now())
    )
    else false
  end;
$$;

-- Only the authenticated server dispatches actions. A customer may only request review.
create function public.transition_manual_order(p_id uuid,p_actor uuid,p_action text,p_input jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  o public.checkout_orders;
  m public.manual_orders;
  target text;
  paid timestamptz;
  ref text := nullif(trim(p_input->>'reference'),'');
  t jsonb := p_input->'token';
begin
  select * into strict o from public.checkout_orders where id=p_id and mode='manual' for update;
  select * into strict m from public.manual_orders where order_id=p_id for update;
  if p_action='review' then
    if p_actor<>o.user_id then raise exception 'Forbidden'; end if;
    target := 'verification_pending';
  else
    if p_actor=o.user_id then raise exception 'Self-review forbidden'; end if;
    target := p_action;
  end if;
  if target=m.state then return; end if;
  if m.state is distinct from p_input->>'expected' then raise exception 'Stale order'; end if;

  if target='awaiting_payment' and m.state='requested' then
    if num_nonnulls(p_input->>'url',p_input->>'upi')<>1 then raise exception 'Payment method required'; end if;
    update public.manual_orders set payment_url=p_input->>'url',upi_id=p_input->>'upi' where order_id=p_id;
  elsif p_action='review' and m.state='awaiting_payment' then
    null;
  elsif target='approved' and m.state in ('awaiting_payment','verification_pending') and o.status='pending' then
    paid := (p_input->>'paidAt')::timestamptz;
    if paid is null or paid>clock_timestamp() or paid<date_trunc('minute',o.created_at)
      or ref is null or (p_input->>'amount')::integer is distinct from o.amount
      or (m.payment_url is not null and ref !~ '^pay_[a-zA-Z0-9]{6,64}$')
      or (m.upi_id is not null and ref !~ '^[0-9]{12}$')
      or (o.plan_id='yearly' and (paid at time zone 'UTC')+interval '1 year'<=(now() at time zone 'UTC'))
      or not exists(select 1 from public.premium_components where slug=m.product and active)
      then raise exception 'Invalid payment'; end if;
    update public.checkout_orders set status='paid',paid_at=paid,payment_id=ref where id=p_id;
    update public.manual_orders set state='approved' where order_id=p_id;
    insert into public.access_tokens(user_id,scope,source_type,slug,order_id,token_hash,token_prefix,token_last4,token_ciphertext,max_downloads)
      values(o.user_id,case when o.slug is null then 'yearly' else 'single' end,
        case when o.slug is null then 'yearly_order' else 'single_order' end,o.slug,p_id,
        t->>'hash',t->>'prefix',t->>'last4',t->>'ciphertext',case when o.slug is not null then 1 end);
  elsif target in ('rejected','cancelled','expired') and o.status='pending' then
    update public.checkout_orders set status='failed' where id=p_id;
  elsif target='refunded' and m.state='approved' and o.status='paid' and ref is not null then
    update public.manual_orders set refund_reference=ref where order_id=p_id;
    update public.checkout_orders set status='refunded' where id=p_id;
    perform public.revoke_order_access_tokens(p_id);
  else
    raise exception 'Invalid transition';
  end if;
  update public.manual_orders set state=target,updated_at=clock_timestamp() where order_id=p_id;
  insert into public.manual_order_events(order_id,actor,state) values(p_id,p_actor,target);
end;
$$;

revoke execute on function public.reserve_checkout_once(),
  public.request_manual_order(uuid,text,text,text,integer),
  public.transition_manual_order(uuid,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.request_manual_order(uuid,text,text,text,integer),
  public.transition_manual_order(uuid,uuid,text,jsonb) to service_role;
commit;
