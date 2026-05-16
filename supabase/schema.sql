-- Supabase schema for KemistPOS

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('admin', 'cashier')),
  active boolean not null default true,
  avatar_url text,
  phone_number text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  barcode text,
  unit_type text not null check (unit_type in ('tablet','strip','box','bottle','syrup')),
  quantity int not null default 0,
  buying_price int not null default 0,
  selling_price int not null default 0,
  expiry_date date,
  batch_number text,
  supplier text,
  low_stock_threshold int not null default 5,
  unit_conversion text,
  updated_at timestamp with time zone default now()
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  cashier_name text not null,
  total_amount int not null,
  total_profit int not null,
  payment_method text not null check (payment_method in ('cash','mpesa')),
  created_at timestamp with time zone default now()
);

create table if not exists sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid references sales(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  quantity int not null,
  unit_type text not null check (unit_type in ('tablet','strip','box','bottle','syrup')),
  unit_price int not null,
  subtotal int not null
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  action text not null,
  resource text not null,
  details jsonb,
  created_at timestamp with time zone default now()
);

create table if not exists whatsapp_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  phone_number text not null,
  enabled boolean not null default true,
  last_sent_at timestamp with time zone,
  updated_at timestamp with time zone default now()
);

create table if not exists report_logs (
  id uuid primary key default gen_random_uuid(),
  whatsapp_setting_id uuid references whatsapp_settings(id) on delete cascade,
  sent_at timestamp with time zone default now(),
  status text not null,
  provider_response jsonb
);

create function if not exists best_selling_products(limit_count int default 5)
  returns table(name text, total_sold int)
  language sql stable as $$
    select p.name, sum(si.quantity) as total_sold
    from sale_items si
    join products p on p.id = si.product_id
    group by p.name
    order by total_sold desc
    limit limit_count;
  $$;

create index if not exists idx_products_quantity on products(quantity);
create index if not exists idx_products_expiry on products(expiry_date);
create index if not exists idx_sales_created_at on sales(created_at);
create index if not exists idx_whatsapp_settings_user_id on whatsapp_settings(user_id);
