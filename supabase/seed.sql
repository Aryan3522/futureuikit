insert into public.premium_components (slug, title) values
  ('kanban', 'Kanban Board'), ('bmw-m4', 'BMW M4');
insert into public.component_prices (slug, currency, amount) values
  ('kanban','INR',999), ('kanban','USD',12), ('bmw-m4','INR',1499), ('bmw-m4','USD',18);
insert into public.plans (id, name, kind) values ('yearly','Yearly all-access','yearly');
insert into public.plan_prices (plan_id, currency, amount) values
  ('yearly','INR',4999), ('yearly','USD',59);