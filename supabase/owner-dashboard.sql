-- Apply after manual-orders.sql. Bootstrap one verified owner separately as the database operator.
begin;
create table public.site_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check(role in ('owner','admin','reviewer','viewer')),
  changed_at timestamptz not null default clock_timestamp()
);
create unique index one_site_owner on public.site_roles(role) where role='owner';
create table public.site_role_events (
  id bigint generated always as identity primary key,
  actor_id uuid not null,
  subject_id uuid not null,
  previous_role text,
  new_role text,
  recorded_at timestamptz not null default clock_timestamp()
);
alter table public.site_roles enable row level security;
alter table public.site_role_events enable row level security;
revoke all on public.site_roles, public.site_role_events from public,anon,authenticated,service_role;
grant select on public.site_roles, public.site_role_events to service_role;

-- Only server-side requests can resolve verified users. No browser role can query auth.users.
create function public.owner_directory(p_actor uuid,p_email text default null)
returns table(member_id uuid, address text, member_role text, changed_at timestamptz)
language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from public.site_roles where user_id=p_actor and role='owner')
    then raise exception 'Owner required'; end if;
  return query select u.id, u.email::text, r.role, r.changed_at
    from auth.users u left join public.site_roles r on r.user_id=u.id
    where u.deleted_at is null and
      ((p_email is null and r.role is not null) or
       (lower(u.email)=lower(trim(p_email)) and u.email_confirmed_at is not null))
    order by (r.role='owner') desc,r.changed_at desc;
end;
$$;

create function public.change_site_role(p_actor uuid,p_subject uuid,p_expected text,p_role text)
returns void language plpgsql security definer set search_path='' as $$
declare
  old_role text;
begin
  if p_actor=p_subject or not exists(select 1 from public.site_roles where user_id=p_actor and role='owner')
    then raise exception 'Owner required'; end if;
  if p_role is null or p_role not in ('admin','reviewer','viewer','remove')
    then raise exception 'Invalid role'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_subject::text,1));
  select role into old_role from public.site_roles where user_id=p_subject for update;
  if old_role='owner' or old_role is distinct from p_expected then raise exception 'Refresh permissions'; end if;
  if p_role='remove' then
    if old_role is null then raise exception 'No assignment'; end if;
    delete from public.site_roles where user_id=p_subject;
  else
    if not exists(select 1 from auth.users where id=p_subject and email_confirmed_at is not null and deleted_at is null)
      then raise exception 'Verified account required'; end if;
    insert into public.site_roles(user_id,role) values(p_subject,p_role)
      on conflict(user_id) do update set role=excluded.role,changed_at=clock_timestamp();
  end if;
  insert into public.site_role_events(actor_id,subject_id,previous_role,new_role)
    values(p_actor,p_subject,old_role,nullif(p_role,'remove'));
end;
$$;

-- Recheck staff privileges inside the transaction. Failed checks roll back the entire order action.
create function public.enforce_order_role() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  staff text;
  buyer uuid;
begin
  select user_id into strict buyer from public.checkout_orders where id=new.order_id;
  if new.state in ('requested','verification_pending') then
    if new.actor <> buyer then raise exception 'Buyer required'; end if;
    if new.state='requested' and not exists(select 1 from public.site_roles where role='owner')
      then raise exception 'Owner setup incomplete'; end if;
  else
    select role into staff from public.site_roles where user_id=new.actor for share;
    if new.actor=buyer or staff is null or staff='viewer'
       or (staff='reviewer' and new.state not in ('awaiting_payment','approved'))
      then raise exception 'Insufficient permissions'; end if;
  end if;
  return new;
end;
$$;
create trigger enforce_order_role before insert on public.manual_order_events
  for each row execute function public.enforce_order_role();
revoke execute on function public.owner_directory(uuid,text), public.change_site_role(uuid,uuid,text,text),
  public.enforce_order_role() from public,anon,authenticated;
grant execute on function public.owner_directory(uuid,text), public.change_site_role(uuid,uuid,text,text) to service_role;
commit;
