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
    select 1 from public.purchases b where b.user_id = p_user and b.slug = c.slug
  ));
$$;

create or replace function public.has_premium_access(p_user uuid, p_slug text)
returns boolean language sql stable security invoker set search_path = ''
as $$
  select exists (select 1 from public.premium_library(p_user) l where l.slug = p_slug);
$$;

revoke execute on function public.premium_library(uuid), public.has_premium_access(uuid,text)
  from public, anon, authenticated;
grant execute on function public.premium_library(uuid), public.has_premium_access(uuid,text)
  to service_role;
