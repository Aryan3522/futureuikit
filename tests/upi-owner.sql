-- Only run in an isolated restored copy. Every fixture is rolled back.
begin;
do $$
declare
 buyer uuid:=gen_random_uuid(); outsider uuid:=gen_random_uuid(); owner_id uuid;
 ref uuid; other uuid; price integer; deadline timestamptz; tok uuid; result jsonb;
begin
 select user_id into strict owner_id from public.site_roles where role='owner';
 select (amount*100)::integer into strict price from public.component_prices where slug='kanban' and currency='INR';
 insert into auth.users(id,email,email_confirmed_at) values (buyer,'buyer@example.invalid',now()),(outsider,'outsider@example.invalid',now());
 set local role service_role;
 begin
   perform public.owner_accounts(outsider,0,'');
   raise exception 'Directory exposed';
 exception when raise_exception then if sqlerrm <> 'Owner required' then raise; end if; end;
 begin
   perform public.owner_access(outsider,buyer,'grant','kanban');
   raise exception 'Owner bypass';
 exception when raise_exception then if sqlerrm <> 'Forbidden' then raise; end if; end;
 perform public.owner_access(owner_id,buyer,'grant','kanban');
 assert public.has_premium_access(buyer,'kanban');
 insert into public.access_tokens(user_id,scope,source_type,slug,token_hash,token_prefix,token_last4,token_ciphertext,max_downloads)
 values(buyer,'single','legacy_purchase','kanban',repeat('b',64),'fui_s_','abcd','fixture',1) returning id into tok;
 perform public.owner_access(owner_id,buyer,'pause',tok::text);
 assert not (select public.access_token_entitlement_active(t,false) from public.access_tokens t where t.id=tok);
 perform public.owner_access(owner_id,buyer,'resume',tok::text);
 assert (select public.access_token_entitlement_active(t,false) from public.access_tokens t where t.id=tok);
 perform public.owner_access(owner_id,buyer,'withdraw','kanban');
 assert not public.has_premium_access(buyer,'kanban');
 assert not (select public.access_token_entitlement_active(t,false) from public.access_tokens t where t.id=tok);
 ref:=public.request_manual_order(buyer,'buyer@example.invalid','kanban','single',price);
 perform public.cancel_own_manual_order(ref,buyer,'requested');
 ref:=public.request_upi_order(buyer,'buyer@example.invalid','kanban','single',price,'payer@test','Example Bank','recipient@test');
 select priority_until into strict deadline from public.manual_orders where order_id=ref and state='awaiting_payment' and bank_name='Example Bank';
 assert deadline between clock_timestamp()+interval '295 seconds' and clock_timestamp()+interval '301 seconds';
 other:=public.request_upi_order(buyer,'buyer@example.invalid','kanban','single',price,'payer@test','Example Bank','recipient@test');
 assert other=ref and deadline=(select priority_until from public.manual_orders where order_id=ref);
 begin
   perform public.cancel_own_manual_order(ref,outsider,'awaiting_payment');
   raise exception 'Wrong buyer';
 exception when raise_exception then if sqlerrm <> 'Forbidden' then raise; end if; end;
 perform public.cancel_own_manual_order(ref,buyer,'awaiting_payment');
 assert (select status='failed' from public.checkout_orders where id=ref);
 ref:=public.request_upi_order(buyer,'buyer@example.invalid','kanban','single',price,'payer@test','Example Bank','recipient@test');
 update public.manual_orders set priority_until=now()-interval '1 minute' where order_id=ref;
 perform public.transition_manual_order(ref,buyer,'review','{"expected":"awaiting_payment"}');
 assert (select late_review from public.manual_orders where order_id=ref);
 begin
   perform public.cancel_own_manual_order(ref,buyer,'verification_pending');
   raise exception 'Cancelled after review';
 exception when raise_exception then if sqlerrm <> 'Order cannot be cancelled at this stage' then raise; end if; end;
 perform public.transition_manual_order(ref,owner_id,'approved',jsonb_build_object('expected','verification_pending','reference','123456789123','amount',price,'paidAt',clock_timestamp(),
 'token',jsonb_build_object('hash',repeat('c',64),'prefix','fui_s_','last4','abcd','ciphertext','fixture')));
 result:=public.consume_entitlement_token(buyer,'kanban','fixture','view',false);
 assert (result->>'ok')::boolean;
 perform public.transition_manual_order(ref,owner_id,'refunded','{"expected":"approved","reference":"refundfixture"}');
 assert (select revoked_at is not null from public.access_tokens where order_id=ref);
end;
$$;
rollback;
