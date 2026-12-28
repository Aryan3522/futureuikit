begin;
create function public.settle_test_checkout(provider_id text, payment text, paise integer, refunded boolean)
returns text language plpgsql security invoker set search_path = ''
as $$
declare
  o public.checkout_orders;
begin
  select * into strict o from public.checkout_orders
    where mode = 'test' and provider_order = provider_id for update;
  if o.amount is distinct from paise or payment is null or payment = ''
    or (o.payment_id is not null and o.payment_id <> payment) then
    raise exception 'Payment mismatch';
  end if;
  if o.status = 'refunded' or (o.status = 'paid' and not refunded) then return o.status; end if;
  if o.status = 'failed' then raise exception 'Invalid order state'; end if;
  update public.checkout_orders set payment_id = payment, paid_at = coalesce(paid_at,now()),
    status = case when refunded then 'refunded' else 'paid' end
    where id = o.id returning status into o.status;
  return o.status;
end;
$$;
revoke execute on function public.settle_test_checkout(text,text,integer,boolean) from public,anon,authenticated;
grant execute on function public.settle_test_checkout(text,text,integer,boolean) to service_role;
commit;
