-- Enable row level security

alter table profiles enable row level security;
alter table products enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table audit_logs enable row level security;
alter table whatsapp_settings enable row level security;
alter table report_logs enable row level security;

-- Profiles access
create policy "Profiles can read their own profile" on profiles
  for select using (auth.uid() = id);
create policy "Admins can manage profiles" on profiles
  for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin')) with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Products access
create policy "Admins can manage products" on products
  for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin')) with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Cashiers can read products" on products
  for select using (exists (select 1 from profiles where id = auth.uid() and role = 'cashier'));

-- Sales access
create policy "Cashiers can create sales" on sales
  for insert using (exists (select 1 from profiles where id = auth.uid() and role = 'cashier')) with check (exists (select 1 from profiles where id = auth.uid() and role = 'cashier'));
create policy "Users can read own sales" on sales
  for select using (user_id = auth.uid());
create policy "Admins can read all sales" on sales
  for select using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Sale items access
create policy "Sale items are readable with sale access" on sale_items
  for select using (exists (select 1 from sales where id = sale_items.sale_id and (user_id = auth.uid() or exists (select 1 from profiles where id = auth.uid() and role = 'admin'))));
create policy "Insert sale items when sale exists" on sale_items
  for insert using (exists (select 1 from sales where id = sale_items.sale_id and user_id = auth.uid()));

-- Audit logs access
create policy "Admins can read audit logs" on audit_logs
  for select using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Insert audit logs" on audit_logs
  for insert using (auth.uid() is not null) with check (auth.uid() is not null);

-- WhatsApp settings access
create policy "Admins can manage WhatsApp settings" on whatsapp_settings
  for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin')) with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Report logs access
create policy "Admins can read report logs" on report_logs
  for select using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Insert report logs" on report_logs
  for insert using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
