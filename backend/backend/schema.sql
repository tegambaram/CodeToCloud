-- ============================================================================
-- Nookmarket — Supabase schema
-- Run this ONCE in your Supabase project: Dashboard → SQL Editor → New query
-- → paste this whole file → Run.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists products (
  id          uuid primary key default gen_random_uuid(),
  vendor_id   uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  description text not null default '',
  price       numeric(10,2) not null check (price >= 0),
  stock       integer not null default 0 check (stock >= 0),
  category    text not null default 'Grocery',
  image_url   text not null default '',
  created_at  timestamptz not null default now()
);

create table if not exists orders (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  total       numeric(10,2) not null default 0,
  status      text not null default 'confirmed' check (status in ('pending','confirmed','completed')),
  created_at  timestamptz not null default now()
);

create table if not exists order_items (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null references orders(id) on delete cascade,
  product_id      uuid not null references products(id),
  quantity        integer not null check (quantity > 0),
  price_at_order  numeric(10,2) not null
);

create index if not exists idx_products_category on products(category);
create index if not exists idx_products_vendor   on products(vendor_id);
create index if not exists idx_order_items_order  on order_items(order_id);
create index if not exists idx_order_items_product on order_items(product_id);
create index if not exists idx_orders_customer on orders(customer_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- The FastAPI backend uses the service_role key, which bypasses RLS entirely
-- — these policies are a safety net in case anything ever calls Supabase
-- directly with a user's own JWT (e.g. future direct-from-frontend reads).
-- ---------------------------------------------------------------------------

alter table products    enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;

create policy "products are publicly readable"
  on products for select
  using (true);

create policy "vendors manage their own products"
  on products for all
  using (auth.uid() = vendor_id)
  with check (auth.uid() = vendor_id);

create policy "customers see their own orders"
  on orders for select
  using (auth.uid() = customer_id);

create policy "customers see their own order items"
  on order_items for select
  using (exists (
    select 1 from orders o where o.id = order_items.order_id and o.customer_id = auth.uid()
  ));

-- ---------------------------------------------------------------------------
-- place_order: the concurrency-safe checkout function
--
-- Locks each product row (SELECT ... FOR UPDATE) before checking stock, so
-- two simultaneous checkouts on the same product physically cannot both
-- succeed if only one unit is left — the second transaction blocks until
-- the first commits its stock decrement, then re-reads the now-lower stock
-- and fails correctly. This is what the "Data Integrity & Concurrency"
-- requirement in the brief is actually testing.
-- ---------------------------------------------------------------------------

create or replace function place_order(p_customer_id uuid, p_items jsonb)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_item       jsonb;
  v_product_id uuid;
  v_quantity   integer;
  v_price      numeric(10,2);
  v_stock      integer;
  v_total      numeric(10,2) := 0;
  v_order_id   uuid;
  v_result     jsonb;
begin
  -- Pass 1: lock every product row up front (sorted by id to avoid deadlocks
  -- between two orders that share products in a different order), validate.
  for v_item in
    select value from jsonb_array_elements(p_items) order by value->>'product_id'
  loop
    v_product_id := (v_item->>'product_id')::uuid;
    v_quantity   := (v_item->>'quantity')::integer;

    select stock, price into v_stock, v_price
    from products
    where id = v_product_id
    for update;

    if v_stock is null then
      raise exception 'PRODUCT_NOT_FOUND:%', v_product_id;
    end if;

    if v_stock < v_quantity then
      raise exception 'INSUFFICIENT_STOCK:%:%', v_product_id, v_stock;
    end if;

    v_total := v_total + (v_price * v_quantity);
  end loop;

  insert into orders (customer_id, total, status)
  values (p_customer_id, v_total, 'confirmed')
  returning id into v_order_id;

  -- Pass 2: everything already validated above, safe to write.
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item->>'product_id')::uuid;
    v_quantity   := (v_item->>'quantity')::integer;

    select price into v_price from products where id = v_product_id;

    insert into order_items (order_id, product_id, quantity, price_at_order)
    values (v_order_id, v_product_id, v_quantity, v_price);

    update products set stock = stock - v_quantity where id = v_product_id;
  end loop;

  select jsonb_build_object(
    'id', o.id,
    'customer_id', o.customer_id,
    'total', o.total,
    'status', o.status,
    'created_at', o.created_at,
    'items', (
      select jsonb_agg(jsonb_build_object(
        'product_id', oi.product_id,
        'quantity', oi.quantity,
        'price_at_order', oi.price_at_order
      ))
      from order_items oi where oi.order_id = o.id
    )
  ) into v_result
  from orders o where o.id = v_order_id;

  return v_result;
end;
$$;
