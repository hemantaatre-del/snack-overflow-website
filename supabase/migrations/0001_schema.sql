-- Snack Overflow: schema, RLS, storage. Run once in Supabase SQL editor (or `supabase db push`).
create extension if not exists pgcrypto;

-- ───────── Admin access ─────────
create table public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admin_users enable row level security;  -- no policies: nobody can read it directly

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;

-- ───────── Catalogue ─────────
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, description text,
  sort_order int not null default 0, is_active boolean not null default true
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null, slug text unique not null, name text not null,
  category_id uuid references public.categories(id) on delete set null,
  flavour text, description text, ingredients text,
  nutrition jsonb,                       -- e.g. {"basis":"per 100 g","rows":[{"label":"Energy","value":"380 kcal"}]}
  net_weight text, mrp numeric(10,2) not null check (mrp >= 0), price numeric(10,2) not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  best_before text, storage_info text,
  is_active boolean not null default true, is_archived boolean not null default false,
  is_featured boolean not null default false, is_bestseller boolean not null default false,
  seo_title text, seo_description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (price <= mrp)
);
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
create index on public.products (category_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  path text not null,                    -- '/products/x.webp' (bundled) or a Storage path in bucket product-images
  alt text, sort_order int not null default 0
);
create index on public.product_images (product_id);

-- ───────── Orders (written only by the server with the service role) ─────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_name text not null, phone text not null, address text, pincode text,
  fulfilment text not null check (fulfilment in ('delivery','pickup')),
  notes text,
  subtotal numeric(10,2) not null, discount numeric(10,2) not null default 0,
  delivery_charge numeric(10,2),         -- NULL = to be confirmed
  total numeric(10,2) not null,          -- subtotal - discount (+ delivery once confirmed)
  coupon_code text,
  status text not null default 'New' check (status in ('New','Confirmed','Preparing','Dispatched','Delivered','Cancelled')),
  payment_status text not null default 'Unpaid' check (payment_status in ('Unpaid','Paid')),
  payment_provider text, payment_ref text,   -- reserved for Razorpay
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
create index on public.orders (created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null, unit_price numeric(10,2) not null, qty int not null check (qty > 0)
);
create index on public.order_items (order_id);

-- ───────── Marketing & content (admin UI arrives in Phase 2) ─────────
create table public.coupons (
  id uuid primary key default gen_random_uuid(), code text unique not null,
  percent_off int check (percent_off between 1 and 100), amount_off numeric(10,2), min_subtotal numeric(10,2) default 0,
  starts_at timestamptz, ends_at timestamptz, is_active boolean not null default true
);
create table public.offers (       -- combo offers
  id uuid primary key default gen_random_uuid(), title text not null, description text,
  product_ids uuid[] not null default '{}', price numeric(10,2) not null,
  starts_at timestamptz, ends_at timestamptz, is_active boolean not null default true
);
create table public.banners (
  id uuid primary key default gen_random_uuid(), title text, subtitle text, image_path text, link text,
  sort_order int default 0, is_active boolean not null default true
);
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,  -- NULL = general testimonial
  author text not null, rating int not null check (rating between 1 and 5), body text not null,
  is_approved boolean not null default false, created_at timestamptz not null default now()
);
create table public.settings (key text primary key, value jsonb not null);

-- ───────── Row-level security ─────────
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupons enable row level security;
alter table public.offers enable row level security;
alter table public.banners enable row level security;
alter table public.reviews enable row level security;
alter table public.settings enable row level security;

create policy "public reads active categories" on public.categories for select using (is_active or public.is_admin());
create policy "admin manages categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads live products" on public.products for select using ((is_active and not is_archived) or public.is_admin());
create policy "admin manages products" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads images of live products" on public.product_images for select using (
  public.is_admin() or exists (select 1 from public.products p where p.id = product_id and p.is_active and not p.is_archived));
create policy "admin manages images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

create policy "admin manages orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manages order items" on public.order_items for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manages coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads live offers" on public.offers for select using (
  public.is_admin() or (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now())));
create policy "admin manages offers" on public.offers for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads active banners" on public.banners for select using (is_active or public.is_admin());
create policy "admin manages banners" on public.banners for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads approved reviews" on public.reviews for select using (is_approved or public.is_admin());
create policy "admin manages reviews" on public.reviews for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads settings" on public.settings for select using (true);
create policy "admin manages settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- ───────── Storage: public-read bucket, admin-only writes ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

create policy "public reads product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin uploads product images" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_admin());
create policy "admin updates product images" on storage.objects for update using (bucket_id = 'product-images' and public.is_admin());
create policy "admin deletes product images" on storage.objects for delete using (bucket_id = 'product-images' and public.is_admin());
