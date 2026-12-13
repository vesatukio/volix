create table if not exists public.volix_marketplace_products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  store_code text not null check (store_code in ('dutakita','superjitu')),
  shop_id bigint not null,
  item_id bigint not null,
  item_name text not null default '',
  description text not null default '',
  item_sku text not null default '',
  image_urls text[] not null default '{}',
  price numeric(14,2) not null default 0 check (price >= 0),
  stock integer not null default 0,
  item_status text not null default 'NORMAL',
  fb_title text,
  fb_description text,
  fb_location text,
  queue_status text not null default 'draft' check (queue_status in ('draft','queued','ready','published','paused','failed')),
  scheduled_at timestamptz,
  published_at timestamptz,
  facebook_url text,
  last_error text,
  shopee_updated_at timestamptz,
  synced_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, store_code, item_id)
);
create index if not exists volix_marketplace_user_queue_idx
  on public.volix_marketplace_products(user_id, queue_status, scheduled_at);
create index if not exists volix_marketplace_user_store_idx
  on public.volix_marketplace_products(user_id, store_code);
alter table public.volix_marketplace_products enable row level security;
grant select, insert, update, delete on public.volix_marketplace_products to authenticated;
drop policy if exists "Users manage own marketplace products" on public.volix_marketplace_products;
create policy "Users manage own marketplace products"
on public.volix_marketplace_products
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
