# Snack Overflow: storefront + admin (Phase 1)

Next.js 15 (App Router, TypeScript) · Tailwind CSS 3 · Supabase (Postgres, Auth, Storage).

## What's included
**Storefront:** home (banners, categories, bestsellers, healthy collection, combos, reviews, Instagram, contact), shop with search/filter/sort, product pages (SEO + structured data, customer review form), cart with coupon codes, checkout that saves an order request then opens a prefilled WhatsApp message, About / Delivery / Privacy / Terms pages.

**Admin (`/admin`):** dashboard, products (CRUD, photos, bulk price & stock), orders (status, payment, delivery charge, WhatsApp, CSV), categories, combo offers (scheduled), coupons, homepage banners, review moderation + testimonials, site settings (announcement, hero text, contact, delivery rules, pickup on/off, page texts).

**Not built (later):** Razorpay payments, automatic stock reduction, coupon usage limits.

**Upgrading from the Phase 1 zip:** no database changes are needed. Replace the code and redeploy.

## Setup (about 30 minutes, one time)

### 1. Supabase
1. Create a project at supabase.com (region: Mumbai / ap-south-1).
2. **SQL Editor → New query**: paste `supabase/migrations/0001_schema.sql` → Run.
3. New query: paste `supabase/seed.sql` → Run. (23 products, categories, settings.)
4. **Authentication → Users → Add user**: your admin email + a strong password (tick "Auto confirm").
5. SQL Editor, run (use your email):
   ```sql
   insert into public.admin_users (user_id) select id from auth.users where email = 'you@example.com';
   ```
6. **Authentication → Providers → Email**: turn **off** "Allow new users to sign up" so nobody else can create accounts.
7. **Project Settings → API**: copy the Project URL, `anon` key and `service_role` key.

### 2. Run locally (optional but recommended)
```bash
npm install
cp .env.example .env.local     # fill in the 3 Supabase values
npm run dev                    # http://localhost:3000   admin: /admin
```

### 3. Deploy on Vercel
1. Push this folder to a GitHub repo (the `.gitignore` keeps `.env*` out).
2. vercel.com → Add New → Project → import the repo.
3. Add environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` (your final URL). Optional: `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`.
4. Deploy. Then change `NEXT_PUBLIC_SITE_URL` to your real domain if you add one and redeploy.

## First-day checklist
- [ ] Home page shows products and photos
- [ ] Add to cart → cart → place a test order → WhatsApp opens with the message
- [ ] `/admin` sign-in works; the test order is listed under Orders
- [ ] Change a price in Admin → Products → it changes on the site within a minute (usually instantly)
- [ ] Upload a photo to a product that has none (e.g. Khakhra) and see it on the shop page
- [ ] Set real **stock** numbers: the seed uses a placeholder of 20 for everything
- [ ] Admin → Settings: check the WhatsApp number, then read and edit the starter Privacy/Terms/Delivery text
- [ ] Create a test coupon, apply it in the cart, and check the WhatsApp message shows the discount
- [ ] Submit a test review on a product page and approve it in Admin → Reviews
- [ ] Delete your test order's data if you want clean reports (Supabase → Table Editor → orders)

## Important notes
- **Order request ≠ confirmed order.** New orders start as `New`. Sales on the dashboard count only Confirmed → Delivered.
- **Stock is not auto-reduced** by orders in Phase 1; update stock in Admin → Products.
- **Delivery charge:** the site never guesses distance. It shows "to be confirmed" (₹20 beyond 5 km, from the `settings` table) and you enter the final charge on the order.
- **Security:** RLS is on for every table. Orders and the service-role key are only touched by server code. Prices and stock are re-read from the database when an order is placed. Admin access requires a row in `admin_users`.
- **Backups:** Supabase free tier has no automatic downloadable backups. Use Settings → Database → Backups on a paid plan, or run `supabase db dump` regularly. Keep migrations in `supabase/migrations`.
- **Razorpay later:** `orders` already has `payment_status`, `payment_provider`, `payment_ref`. Add `/api/payments/create` (create Razorpay order from the saved order total) and `/api/payments/webhook` (verify signature, mark `Paid`).
- Nutrition tables are blank on purpose. Add them per product in Admin from your printed labels. The Jaggery Lemon Tea label's nutrition values looked inconsistent; please correct before publishing.
