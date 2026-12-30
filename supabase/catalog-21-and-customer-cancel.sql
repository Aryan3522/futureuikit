-- Future UI: Complete 21-component catalog, approved INR pricing, and safe customer cancellation
-- Non-destructive, idempotent, transactional migration.
-- PREREQUISITES: Apply AFTER schema.sql, access.sql, checkout-orders.sql, source-access.sql,
--                access-tokens.sql, manual-orders.sql, and owner-dashboard.sql.
-- IMPORTANT: Take and verify a full pg_dump backup BEFORE applying to production!
--
-- ASSET REDISTRIBUTION REVIEW BEFORE ENABLING FOR SALE:
--   Verify third-party licenses/rights for: bmw-m4, scifi-helmet, noir-hero-3d,
--   puzzle-video, and automotive-carousel. Existing `active` flags are preserved on conflict.

begin;

-- 1. Register all 21 premium components synced with src/lib/premium/release.json.
-- Existing `active` flags are intentionally preserved on conflict.
insert into public.premium_components (slug, title, active) values
  ('otp-verification',    'OTP Verification',    true),
  ('browser-window',      'Browser Window',      true),
  ('icon-cloud',          'Icon Cloud',          true),
  ('particles',           'Particles',           true),
  ('calculator',          'Calculator',          true),
  ('cinematic-error',     'Cinematic Error',     true),
  ('command-palette',     'Command Palette',     true),
  ('terminal',            'Terminal',            true),
  ('project-deck',        'Project Deck',        true),
  ('noir-hero-3d',        'Noir Hero 3D',        true),
  ('scifi-helmet',        'Sci-Fi Helmet',       true),
  ('puzzle-video',        'Puzzle Video',        true),
  ('ai-chat',             'AI Chat',             true),
  ('automotive-carousel', 'Automotive Carousel', true),
  ('rich-text-editor',    'Rich Text Editor',    true),
  ('dynamic-form',        'Dynamic Form',        true),
  ('bmw-m4',              'BMW M4',              true),
  ('filter-builder',      'Filter Builder',      true),
  ('kanban',              'Kanban Board',        true),
  ('form-builder',        'Form Builder',        true),
  ('workflow-builder',    'Workflow Builder',    true)
on conflict (slug) do update set
  title = excluded.title;

-- 2. Upsert approved INR & USD catalog prices (Supabase is the single source of truth).
-- INR is the settlement currency; USD is the global reference price for international buyers.
-- Does NOT modify historical checkout_orders.amount or purchases.amount_paid.
insert into public.component_prices (slug, currency, amount) values
  ('otp-verification',    'INR',   99), ('otp-verification',    'USD',  2),
  ('browser-window',      'INR',  149), ('browser-window',      'USD',  2),
  ('icon-cloud',          'INR',  149), ('icon-cloud',          'USD',  2),
  ('particles',           'INR',  149), ('particles',           'USD',  2),
  ('calculator',          'INR',  199), ('calculator',          'USD',  3),
  ('cinematic-error',     'INR',  199), ('cinematic-error',     'USD',  3),
  ('command-palette',     'INR',  249), ('command-palette',     'USD',  3),
  ('terminal',            'INR',  299), ('terminal',            'USD',  4),
  ('project-deck',        'INR',  299), ('project-deck',        'USD',  4),
  ('noir-hero-3d',        'INR',  349), ('noir-hero-3d',        'USD',  4),
  ('scifi-helmet',        'INR',  399), ('scifi-helmet',        'USD',  5),
  ('puzzle-video',        'INR',  449), ('puzzle-video',        'USD',  6),
  ('ai-chat',             'INR',  499), ('ai-chat',             'USD',  6),
  ('automotive-carousel', 'INR',  599), ('automotive-carousel', 'USD',  7),
  ('rich-text-editor',    'INR',  599), ('rich-text-editor',    'USD',  7),
  ('dynamic-form',        'INR',  649), ('dynamic-form',        'USD',  8),
  ('bmw-m4',              'INR',  699), ('bmw-m4',              'USD',  9),
  ('filter-builder',      'INR',  699), ('filter-builder',      'USD',  9),
  ('kanban',              'INR',  799), ('kanban',              'USD', 10),
  ('form-builder',        'INR',  999), ('form-builder',        'USD', 12),
  ('workflow-builder',    'INR', 1299), ('workflow-builder',    'USD', 16)
on conflict (slug, currency) do update set
  amount = excluded.amount;

-- 3. Ensure Yearly All-Access plan exists and update catalog prices to INR 2,999 / USD 35 per year.
insert into public.plans (id, name, kind, active)
values ('yearly', 'Yearly all-access', 'yearly', true)
on conflict (id) do update set
  name = excluded.name,
  kind = excluded.kind;

insert into public.plan_prices (plan_id, currency, amount) values
  ('yearly', 'INR', 2999),
  ('yearly', 'USD',   35)
on conflict (plan_id, currency) do update set
  amount = excluded.amount;

-- 4. Safe customer self-cancellation for unpaid requests ONLY
-- (requested or awaiting_payment). Never allowed after verification_pending, approved, or refunded.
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

commit;
