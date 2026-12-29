-- Apply after schema.sql, access.sql, checkout-orders.sql, and source-access.sql.
-- Unique download/access tokens for single-component purchases (1-time use)
-- and yearly plans (reusable account token for all active premium components).
begin;

create table if not exists public.access_tokens (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  scope            text not null check (scope in ('single', 'yearly')),
  source_type      text not null check (source_type in ('single_order', 'yearly_order', 'legacy_purchase', 'legacy_subscription')),
  slug             text references public.premium_components(slug),
  order_id         uuid references public.checkout_orders(id) on delete cascade,
  subscription_id  uuid references public.subscriptions(id) on delete cascade,
  token_hash       text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  token_prefix     text not null check (token_prefix ~ '^fui_[sy]_'),
  token_last4      text not null check (char_length(token_last4) = 4),
  token_ciphertext text not null,
  max_downloads    integer check (max_downloads is null or max_downloads > 0),
  downloads_used   integer not null default 0 check (downloads_used >= 0),
  created_at       timestamptz not null default now(),
  last_used_at     timestamptz,
  consumed_at      timestamptz,
  last_release     text,
  revoked_at       timestamptz,
  check (scope = case when source_type in ('single_order','legacy_purchase') then 'single' else 'yearly' end),
  check (scope <> 'single' or (max_downloads is not null and max_downloads = 1)),
  check ((scope = 'single') = (slug is not null and max_downloads = 1)),
  check ((scope = 'yearly') = (slug is null and max_downloads is null)),
  check ((source_type in ('single_order', 'yearly_order')) = (order_id is not null)),
  check ((source_type = 'legacy_subscription') = (subscription_id is not null)),
  check (max_downloads is null or downloads_used <= max_downloads)
);

create index if not exists access_tokens_user_idx on public.access_tokens(user_id);
create index if not exists access_tokens_slug_idx on public.access_tokens(user_id, slug) where slug is not null;
create unique index if not exists access_tokens_order_uidx on public.access_tokens(order_id) where order_id is not null;
create unique index if not exists access_tokens_legacy_purchase_uidx on public.access_tokens(user_id, slug) where source_type = 'legacy_purchase';
create unique index if not exists access_tokens_legacy_sub_uidx on public.access_tokens(subscription_id) where subscription_id is not null;

alter table public.access_tokens enable row level security;
revoke all on public.access_tokens from public, anon, authenticated, service_role;
grant select, insert, update on public.access_tokens to service_role;

-- Optional token attribution on source delivery events (backward-compatible).
alter table public.premium_source_events
  add column if not exists token_id uuid references public.access_tokens(id) on delete set null;

create index if not exists source_by_token on public.premium_source_events(token_id, recorded_at)
  where token_id is not null;

-- Helper: checks whether a token's underlying entitlement is currently valid.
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
        and o.provider_order is not null
        and (o.mode = 'live' or (o.mode = 'test' and p_allow_test))
    )
    when p_token.source_type = 'yearly_order' then exists (
      select 1 from public.checkout_orders o
      where o.id = p_token.order_id
        and o.user_id = p_token.user_id
        and o.plan_id = 'yearly'
        and o.status = 'paid'
        and o.paid_at is not null
        and o.payment_id is not null
        and o.provider_order is not null
        and (o.mode = 'live' or (o.mode = 'test' and p_allow_test))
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

-- Check delivery readiness without spending a token or logging an event.
create or replace function public.source_delivery_ready()
returns boolean language sql stable security invoker set search_path = ''
as $$
  select to_regprocedure('public.claim_access_token(text,text,text,text,boolean)') is not null
    and to_regprocedure('public.consume_entitlement_token(uuid,text,text,text,boolean)') is not null
    and to_regprocedure('public.revoke_order_access_tokens(uuid)') is not null
    and to_regclass('public.premium_source_events') is not null
    and to_regclass('public.access_tokens') is not null;
$$;
revoke execute on function public.source_delivery_ready() from public, anon, authenticated;
grant execute on function public.source_delivery_ready() to service_role;

-- Atomically verify and (for single-use tokens) consume a presented access token.
-- Returns JSON: { ok, code, event_id, token_id, scope, slug, downloads_used, max_downloads }
create or replace function public.claim_access_token(
  p_token_hash text,
  p_slug text,
  p_release text,
  p_action text,
  p_allow_test boolean
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  tok public.access_tokens;
  event_id uuid;
  grant_kind text;
begin
  if p_action not in ('view', 'download') then
    return jsonb_build_object('ok', false, 'code', 'INVALID_ACTION');
  end if;

  if not exists (select 1 from public.premium_components where slug = p_slug and active) then
    return jsonb_build_object('ok', false, 'code', 'COMPONENT_NOT_FOUND');
  end if;

  select * into tok
  from public.access_tokens
  where token_hash = p_token_hash
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'INVALID_TOKEN');
  end if;

  if tok.revoked_at is not null then
    return jsonb_build_object('ok', false, 'code', 'TOKEN_REVOKED');
  end if;

  if not public.access_token_entitlement_active(tok, p_allow_test) then
    if tok.scope = 'yearly' then
      return jsonb_build_object('ok', false, 'code', 'PLAN_EXPIRED');
    end if;
    return jsonb_build_object('ok', false, 'code', 'ENTITLEMENT_REVOKED');
  end if;

  if tok.scope = 'single' then
    if tok.slug is distinct from p_slug then
      return jsonb_build_object('ok', false, 'code', 'WRONG_COMPONENT', 'slug', tok.slug);
    end if;
    if tok.downloads_used >= tok.max_downloads then
      return jsonb_build_object(
        'ok', false,
        'code', 'TOKEN_EXHAUSTED',
        'slug', tok.slug,
        'consumed_at', tok.consumed_at
      );
    end if;

    update public.access_tokens
    set downloads_used = downloads_used + 1,
        consumed_at = coalesce(consumed_at, now()),
        last_used_at = now(),
        last_release = p_release
    where id = tok.id
    returning * into tok;
  else
    update public.access_tokens
    set downloads_used = downloads_used + 1,
        last_used_at = now(),
        last_release = p_release
    where id = tok.id
    returning * into tok;
  end if;

  grant_kind := case
    when tok.source_type = 'single_order' then 'single'
    when tok.source_type = 'yearly_order' then 'yearly'
    else 'legacy'
  end;

  insert into public.premium_source_events(
    user_id, component, release_id, action, order_id, grant_type, token_id
  )
  values (
    tok.user_id, p_slug, p_release, p_action, tok.order_id, grant_kind, tok.id
  )
  returning id into event_id;

  return jsonb_build_object(
    'ok', true,
    'code', 'OK',
    'event_id', event_id,
    'token_id', tok.id,
    'user_id', tok.user_id,
    'scope', tok.scope,
    'slug', tok.slug,
    'downloads_used', tok.downloads_used,
    'max_downloads', tok.max_downloads
  );
end;
$$;

-- Browser cookie access: prefer an active yearly token (unlimited) so owners with a
-- yearly pass can always view/download every component; otherwise atomically consume
-- an unused single-component token (prevents bypassing the 1-time download limit).
create or replace function public.consume_entitlement_token(
  p_user uuid,
  p_slug text,
  p_release text,
  p_action text,
  p_allow_test boolean
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  tok public.access_tokens;
  saw_exhausted boolean := false;
  event_id uuid;
  grant_kind text;
begin
  if p_action not in ('view', 'download') then
    return jsonb_build_object('ok', false, 'code', 'INVALID_ACTION');
  end if;

  if not exists (select 1 from public.premium_components where slug = p_slug and active) then
    return jsonb_build_object('ok', false, 'code', 'COMPONENT_NOT_FOUND');
  end if;

  -- 1. Check active yearly account token first (unlimited view & download).
  select * into tok
  from public.access_tokens
  where user_id = p_user
    and scope = 'yearly'
    and revoked_at is null
    and public.access_token_entitlement_active(access_tokens, p_allow_test)
  order by (source_type = 'yearly_order') desc, created_at desc
  limit 1
  for update;

  if found then
    update public.access_tokens
    set downloads_used = downloads_used + 1,
        last_used_at = now(),
        last_release = p_release
    where id = tok.id
    returning * into tok;

    grant_kind := case when tok.source_type = 'yearly_order' then 'yearly' else 'legacy' end;

    insert into public.premium_source_events(
      user_id, component, release_id, action, order_id, grant_type, token_id
    )
    values (
      p_user, p_slug, p_release, p_action, tok.order_id, grant_kind, tok.id
    )
    returning id into event_id;

    return jsonb_build_object(
      'ok', true,
      'code', 'OK',
      'event_id', event_id,
      'token_id', tok.id,
      'scope', 'yearly',
      'downloads_used', tok.downloads_used,
      'max_downloads', null
    );
  end if;

  -- 2. Otherwise check single-component tokens for this exact slug.
  for tok in
    select *
    from public.access_tokens
    where user_id = p_user
      and scope = 'single'
      and slug = p_slug
      and revoked_at is null
      and public.access_token_entitlement_active(access_tokens, p_allow_test)
    order by (source_type = 'single_order') desc, created_at asc
    for update
  loop
    if tok.downloads_used < tok.max_downloads then
      update public.access_tokens
      set downloads_used = downloads_used + 1,
          consumed_at = coalesce(consumed_at, now()),
          last_used_at = now(),
          last_release = p_release
      where id = tok.id
      returning * into tok;

      grant_kind := case when tok.source_type = 'single_order' then 'single' else 'legacy' end;

      insert into public.premium_source_events(
        user_id, component, release_id, action, order_id, grant_type, token_id
      )
      values (
        p_user, p_slug, p_release, p_action, tok.order_id, grant_kind, tok.id
      )
      returning id into event_id;

      return jsonb_build_object(
        'ok', true,
        'code', 'OK',
        'event_id', event_id,
        'token_id', tok.id,
        'scope', 'single',
        'slug', tok.slug,
        'downloads_used', tok.downloads_used,
        'max_downloads', tok.max_downloads
      );
    else
      saw_exhausted := true;
    end if;
  end loop;

  if saw_exhausted then
    return jsonb_build_object('ok', false, 'code', 'TOKEN_EXHAUSTED', 'slug', p_slug);
  end if;

  return jsonb_build_object('ok', false, 'code', 'NO_ACCESS');
end;
$$;

-- Revoke tokens linked to a refunded order.
create or replace function public.revoke_order_access_tokens(p_order uuid)
returns integer
language plpgsql security invoker set search_path = ''
as $$
declare
  affected integer;
begin
  update public.access_tokens
  set revoked_at = coalesce(revoked_at, now())
  where order_id = p_order
    and revoked_at is null;
  get diagnostics affected = row_count;
  return affected;
end;
$$;

-- Serialize minting against refunds and reject stale or mismatched grants.
create or replace function public.validate_access_token_insert()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if new.order_id is not null then
    perform 1 from public.checkout_orders where id = new.order_id for share;
  end if;
  if public.access_token_entitlement_active(new, true) is not true then
    raise exception 'Missing active entitlement';
  end if;
  return new;
end;
$$;
create or replace trigger validate_access_token_insert before insert on public.access_tokens
for each row execute function public.validate_access_token_insert();

create or replace function public.revoke_refunded_access_tokens()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  perform public.revoke_order_access_tokens(new.id);
  return new;
end;
$$;
create or replace trigger revoke_refunded_access_tokens after update of status on public.checkout_orders
for each row when (new.status = 'refunded')
execute function public.revoke_refunded_access_tokens();

revoke execute on function public.validate_access_token_insert(), public.revoke_refunded_access_tokens()
from public, anon, authenticated;

revoke execute on function
  public.access_token_entitlement_active(public.access_tokens, boolean),
  public.claim_access_token(text, text, text, text, boolean),
  public.consume_entitlement_token(uuid, text, text, text, boolean),
  public.revoke_order_access_tokens(uuid)
from public, anon, authenticated;

grant execute on function
  public.access_token_entitlement_active(public.access_tokens, boolean),
  public.claim_access_token(text, text, text, text, boolean),
  public.consume_entitlement_token(uuid, text, text, text, boolean),
  public.revoke_order_access_tokens(uuid)
to service_role;

commit;
