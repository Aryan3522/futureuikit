-- Run after manual-orders and owner-dashboard. Isolated from catalog price changes.
begin;
alter table public.manual_orders
  add column if not exists payer_upi text,
  add column if not exists bank_name text,
  add column if not exists priority_until timestamptz,
  add column if not exists late_review boolean not null default false;
create index if not exists manual_queue on public.manual_orders(state,late_review,updated_at desc);

create or replace function public.enforce_order_role() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  staff text;
  buyer uuid;
  current_state text;
begin
  select user_id into strict buyer from public.checkout_orders where id = new.order_id;
  select state into current_state from public.manual_orders where order_id = new.order_id;

  if new.state in ('requested', 'verification_pending') then
    if new.actor <> buyer then raise exception 'Buyer required'; end if;
    if new.state = 'requested' and not exists (select 1 from public.site_roles where role = 'owner')
      then raise exception 'Owner setup incomplete'; end if;
  elsif new.state='awaiting_payment' and new.actor=buyer and exists (
    select 1 from public.manual_orders where order_id=new.order_id and state='awaiting_payment'
    and payer_upi is not null and bank_name is not null and upi_id is not null and priority_until is not null)
    then return new;
  elsif new.state = 'cancelled' and new.actor = buyer then
    if current_state is null or current_state not in ('requested', 'awaiting_payment')
      then raise exception 'Cannot cancel after payment verification or approval'; end if;
  else
    select role into staff from public.site_roles where user_id = new.actor for share;
    if new.actor = buyer or staff is null or staff = 'viewer'
       or (staff = 'reviewer' and new.state not in ('awaiting_payment', 'approved'))
      then raise exception 'Insufficient permissions'; end if;
  end if;
  return new;
end;
$$;

create or replace function public.cancel_own_manual_order(
  p_id uuid,
  p_actor uuid,
  p_expected text
) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  o public.checkout_orders;
  m public.manual_orders;
begin
  select * into strict o from public.checkout_orders where id = p_id and mode = 'manual' for update;
  select * into strict m from public.manual_orders where order_id = p_id for update;

  if p_actor <> o.user_id then raise exception 'Forbidden'; end if;
  if m.state = 'cancelled' then return; end if;
  if m.state is distinct from p_expected then raise exception 'Stale order'; end if;
  if o.status <> 'pending' or m.state not in ('requested', 'awaiting_payment')
    then raise exception 'Order cannot be cancelled at this stage'; end if;

  -- Log event first while manual_orders.state still holds the prior state for enforce_order_role().
  insert into public.manual_order_events (order_id, actor, state) values (p_id, p_actor, 'cancelled');
  update public.checkout_orders set status = 'failed' where id = p_id;
  update public.manual_orders set state = 'cancelled', updated_at = clock_timestamp() where order_id = p_id;
end;
$$;

revoke execute on function public.enforce_order_role(),
  public.cancel_own_manual_order(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.cancel_own_manual_order(uuid, uuid, text) to service_role;



create or replace function public.request_upi_order(p_user uuid,p_email text,p_slug text,p_kind text,
 p_amount integer,p_payer text,p_bank text,p_recipient text) returns uuid
language plpgsql security invoker set search_path='' as $$
declare ref uuid; m public.manual_orders;
begin
 if p_payer is null or p_recipient is null or p_bank is null or
    p_payer !~ '^[a-zA-Z0-9._-]{2,100}@[a-zA-Z0-9.-]{2,64}$' or
    p_recipient !~ '^[a-zA-Z0-9._-]{2,100}@[a-zA-Z0-9.-]{2,64}$' or
    lower(p_payer)=lower(p_recipient) or length(trim(p_bank)) not between 2 and 80 or p_bank ~ '[[:cntrl:]]'
    then raise exception 'Invalid payer'; end if;
 ref := public.request_manual_order(p_user,p_email,p_slug,p_kind,p_amount);
 select * into strict m from public.manual_orders where order_id=ref for update;
 if m.state <> 'requested' then return ref; end if;
 if not exists(select 1 from public.checkout_orders where id=ref and amount=p_amount and user_id=p_user and status='pending')
   then raise exception 'Stale request'; end if;
 update public.manual_orders set payer_upi=p_payer,bank_name=trim(p_bank),upi_id=p_recipient,
   priority_until=clock_timestamp()+interval '5 minutes',state='awaiting_payment',updated_at=clock_timestamp()
   where order_id=ref;
 insert into public.manual_order_events(order_id,actor,state) values(ref,p_user,'awaiting_payment');
 return ref;
end;
$$;
create or replace function public.order_priority() returns trigger language plpgsql set search_path='' as $$
begin
 if old.state='awaiting_payment' and new.state='verification_pending' then
   new.late_review := coalesce(old.priority_until < clock_timestamp(),false);
 end if;
 return new;
end;
$$;
create or replace trigger order_priority before update of state on public.manual_orders
 for each row execute function public.order_priority();
revoke execute on function public.request_upi_order(uuid,text,text,text,integer,text,text,text), public.order_priority() from public,anon,authenticated;
grant execute on function public.request_upi_order(uuid,text,text,text,integer,text,text,text) to service_role;

create table if not exists public.component_grants(
 user_id uuid references auth.users(id) on delete cascade, slug text references public.premium_components(slug),
 active boolean not null, primary key(user_id,slug));
create table if not exists public.owner_access_log(
 id bigint generated always as identity primary key, actor uuid not null, subject uuid not null,
 operation text not null, target text not null, recorded_at timestamptz not null default clock_timestamp());
alter table public.component_grants enable row level security;
alter table public.owner_access_log enable row level security;
revoke all on public.component_grants,public.owner_access_log from public,anon,authenticated,service_role;
grant select on public.component_grants,public.owner_access_log to service_role;
alter table public.access_tokens add column if not exists paused_at timestamptz;
create or replace view public.single_access with (security_invoker=true) as
 select user_id,slug from public.purchases union select user_id,slug from public.component_grants where active;
revoke all on public.single_access from public,anon,authenticated;
grant select on public.single_access to service_role;

-- Apply after schema.sql. Only trusted server code may query another user's rights.
create or replace function public.premium_library(p_user uuid)
returns table(slug text, plan_kind text)
language sql stable security invoker set search_path = ''
as $$
  with membership as (
    select p.kind from public.subscriptions s
    join public.plans p on p.id = s.plan_id
    where s.user_id = p_user and s.status = 'active'
      and s.starts_at <= now() and (s.expires_at is null or s.expires_at > now())
    order by s.expires_at desc nulls first limit 1
  )
  select c.slug, m.kind from public.premium_components c
  left join membership m on true
  where c.active and (m.kind is not null or exists (
    select 1 from public.single_access b where b.user_id = p_user and b.slug = c.slug
  ));
$$;

create or replace function public.access_token_entitlement_active(
  p_token public.access_tokens,
  p_allow_test boolean
) returns boolean
language sql stable security invoker set search_path = ''
as $$
  select case
    when p_token.paused_at is not null or p_token.revoked_at is not null then false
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
      select 1 from public.single_access b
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

create or replace function public.has_premium_access(p_user uuid,p_slug text)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.single_access where user_id=p_user and slug=p_slug)
   or exists(select 1 from public.subscriptions where user_id=p_user and status='active'
     and (expires_at is null or expires_at>now()));
$$;
revoke execute on function public.has_premium_access(uuid,text) from public,anon,authenticated;
grant execute on function public.has_premium_access(uuid,text) to service_role;

create or replace function public.owner_access(p_actor uuid,p_subject uuid,p_operation text,p_target text)
returns void language plpgsql security definer set search_path='' as $$
begin
 if p_actor=p_subject or not exists(select 1 from public.site_roles where user_id=p_actor and role='owner')
   or not exists(select 1 from auth.users where id=p_subject and deleted_at is null and email_confirmed_at is not null)
   then raise exception 'Forbidden'; end if;
 if p_operation='grant' then
   if not exists(select 1 from public.premium_components where slug=p_target and active)
     or exists(select 1 from public.single_access where user_id=p_subject and slug=p_target)
     then raise exception 'Invalid component or already granted'; end if;
   insert into public.component_grants values(p_subject,p_target,true)
    on conflict(user_id,slug) do update set active=true where not public.component_grants.active;
 elsif p_operation='withdraw' then
   update public.component_grants set active=false where user_id=p_subject and slug=p_target and active;
 elsif p_operation in ('pause','resume') then
   update public.access_tokens set paused_at=case when p_operation='pause' then clock_timestamp() end
    where id=p_target::uuid and user_id=p_subject and revoked_at is null and (paused_at is null)=(p_operation='pause');
 else raise exception 'Unknown operation'; end if;
 if not found then raise exception 'Stale access'; end if;
 insert into public.owner_access_log(actor,subject,operation,target) values(p_actor,p_subject,p_operation,p_target);
end;
$$;

create index if not exists manual_actor_activity on public.manual_order_events(actor,recorded_at desc);
create or replace function public.owner_accounts(p_actor uuid,p_page int,p_search text)
returns table(member_id uuid,address text,member_role text,joined timestamptz,confirmed boolean,last_login timestamptz,last_activity timestamptz)
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.site_roles where user_id=p_actor and role='owner') then raise exception 'Owner required'; end if;
 return query with members as (
 select u.id,u.email,u.created_at,u.email_confirmed_at,u.last_sign_in_at from auth.users u where u.deleted_at is null
 and (p_search='' or strpos(lower(u.email),lower(p_search))>0 or u.id::text=p_search)
 order by u.created_at desc,u.id limit 21 offset greatest(p_page,0)*20)
 select u.id,u.email::text,r.role,u.created_at,u.email_confirmed_at is not null,u.last_sign_in_at,
 greatest(u.last_sign_in_at,(select max(e.recorded_at) from public.premium_source_events e where e.user_id=u.id),
 (select max(e.recorded_at) from public.manual_order_events e where e.actor=u.id),
 (select max(o.created_at) from public.checkout_orders o where o.user_id=u.id))
 from members u left join public.site_roles r on r.user_id=u.id order by u.created_at desc,u.id;
end;
$$;
revoke execute on function public.owner_access(uuid,uuid,text,text),public.owner_accounts(uuid,int,text) from public,anon,authenticated;
grant execute on function public.owner_access(uuid,uuid,text,text),public.owner_accounts(uuid,int,text) to service_role;
notify pgrst,'reload schema';
commit;
