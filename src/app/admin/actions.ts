'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/format';
import { ORDER_STATUSES } from '@/lib/types';

/** Every action re-checks the admin role on the server. RLS enforces it again in the database. */
async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: ok } = await supabase.rpc('is_admin');
  if (!ok) redirect('/admin/login?error=' + encodeURIComponent('This account is not an admin'));
  return supabase;
}
const refresh = () => { revalidatePath('/', 'layout'); };

export async function signIn(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: String(formData.get('email') ?? ''), password: String(formData.get('password') ?? '') });
  if (error) redirect('/admin/login?error=' + encodeURIComponent('Wrong email or password'));
  redirect('/admin');
}
export async function signOut() {
  const supabase = await createClient(); await supabase.auth.signOut(); redirect('/admin/login');
}

const num = z.coerce.number().min(0);
const Product = z.object({
  name: z.string().trim().min(2).max(120), sku: z.string().trim().min(2).max(40),
  category_id: z.string().uuid().or(z.literal('')), flavour: z.string().trim().max(60),
  description: z.string().trim().max(2000), ingredients: z.string().trim().max(1000),
  net_weight: z.string().trim().max(30), mrp: num, price: num, stock: z.coerce.number().int().min(0),
  best_before: z.string().trim().max(120), storage_info: z.string().trim().max(300),
  seo_title: z.string().trim().max(70), seo_description: z.string().trim().max(170),
  nutrition_basis: z.string().trim().max(40), nutrition_rows: z.string().max(1500),
}).refine((v) => v.price <= v.mrp, { message: 'Selling price cannot be higher than MRP', path: ['price'] });

const orNull = (s: string) => (s === '' ? null : s);
function parseNutrition(basis: string, text: string) {
  const rows = text.split('\n').map((l) => l.split(':')).filter((p) => p.length >= 2 && p[0].trim())
    .map((p) => ({ label: p[0].trim(), value: p.slice(1).join(':').trim() }));
  return rows.length ? { basis: basis || undefined, rows } : null;
}

export async function saveProduct(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const raw = Object.fromEntries(formData.entries());
  const parsed = Product.safeParse(raw);
  if (!parsed.success) redirect(`/admin/products/${id || 'new'}?error=` + encodeURIComponent(parsed.error.issues[0].message));
  const v = parsed.data;
  const row = {
    name: v.name, sku: v.sku, category_id: orNull(v.category_id), flavour: orNull(v.flavour), description: orNull(v.description),
    ingredients: orNull(v.ingredients), net_weight: orNull(v.net_weight), mrp: v.mrp, price: v.price, stock: v.stock,
    best_before: orNull(v.best_before), storage_info: orNull(v.storage_info), seo_title: orNull(v.seo_title), seo_description: orNull(v.seo_description),
    nutrition: parseNutrition(v.nutrition_basis, v.nutrition_rows),
    is_active: formData.get('is_active') === 'on', is_featured: formData.get('is_featured') === 'on', is_bestseller: formData.get('is_bestseller') === 'on',
  };
  let pid = id;
  if (id) {
    const { error } = await supabase.from('products').update(row).eq('id', id);
    if (error) redirect(`/admin/products/${id}?error=` + encodeURIComponent(error.message));
  } else {
    const { data, error } = await supabase.from('products').insert({ ...row, slug: slugify(v.name) + '-' + Math.random().toString(36).slice(2, 5) }).select('id').single();
    if (error || !data) redirect('/admin/products/new?error=' + encodeURIComponent(error?.message ?? 'Could not save'));
    pid = data.id;
  }
  // Image uploads (admin-only Storage policy; 2 MB, jpeg/png/webp enforced by the bucket)
  const files = formData.getAll('images').filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length) {
    const { data: existing } = await supabase.from('product_images').select('sort_order').eq('product_id', pid).order('sort_order', { ascending: false }).limit(1);
    let order = (existing?.[0]?.sort_order ?? -1) + 1;
    for (const f of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 2 * 1024 * 1024) redirect(`/admin/products/${pid}?error=` + encodeURIComponent(`${f.name}: use JPG, PNG or WebP under 2 MB`));
      const ext = f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : 'jpg';
      const path = `${pid}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      const up = await supabase.storage.from('product-images').upload(path, f, { contentType: f.type });
      if (up.error) redirect(`/admin/products/${pid}?error=` + encodeURIComponent(up.error.message));
      await supabase.from('product_images').insert({ product_id: pid, path, alt: v.name, sort_order: order++ });
    }
  }
  refresh();
  redirect(`/admin/products/${pid}?saved=1`);
}

export async function deleteImage(formData: FormData) {
  const supabase = await requireAdmin();
  const imageId = String(formData.get('imageId')), productId = String(formData.get('productId'));
  const { data } = await supabase.from('product_images').select('path').eq('id', imageId).single();
  await supabase.from('product_images').delete().eq('id', imageId);
  if (data && !data.path.startsWith('/')) await supabase.storage.from('product-images').remove([data.path]);
  refresh(); redirect(`/admin/products/${productId}`);
}
export async function makePrimary(formData: FormData) {
  const supabase = await requireAdmin();
  const imageId = String(formData.get('imageId')), productId = String(formData.get('productId'));
  const { data } = await supabase.from('product_images').select('sort_order').eq('product_id', productId).order('sort_order').limit(1);
  await supabase.from('product_images').update({ sort_order: (data?.[0]?.sort_order ?? 0) - 1 }).eq('id', imageId);
  refresh(); redirect(`/admin/products/${productId}`);
}

export async function setArchived(formData: FormData) {
  const supabase = await requireAdmin();
  await supabase.from('products').update({ is_archived: formData.get('archive') === '1', is_active: formData.get('archive') !== '1' }).eq('id', String(formData.get('id')));
  refresh(); redirect('/admin/products');
}
export async function deleteProduct(formData: FormData) {
  const supabase = await requireAdmin();
  await supabase.from('products').delete().eq('id', String(formData.get('id')));  // past orders keep their line items (product_id set null)
  refresh(); redirect('/admin/products');
}

/** Bulk price + stock update from the products table. Only changed rows are written. */
export async function bulkUpdate(formData: FormData) {
  const supabase = await requireAdmin();
  const ids = formData.getAll('id').map(String);
  let bad = '';
  for (const id of ids) {
    const price = Number(formData.get(`price_${id}`)), mrp = Number(formData.get(`mrp_${id}`)), stock = Number(formData.get(`stock_${id}`));
    if (![price, mrp, stock].every(Number.isFinite) || price < 0 || stock < 0 || !Number.isInteger(stock) || price > mrp) { bad = 'Check prices (price must not exceed MRP) and stock (whole numbers)'; continue; }
    await supabase.from('products').update({ price, mrp, stock }).eq('id', id);
  }
  refresh(); redirect('/admin/products?' + (bad ? 'error=' + encodeURIComponent(bad) : 'saved=1'));
}

export async function updateOrder(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get('id')), status = String(formData.get('status')), pay = String(formData.get('payment_status'));
  if (!(ORDER_STATUSES as readonly string[]).includes(status) || !['Paid', 'Unpaid'].includes(pay)) return;
  const dc = String(formData.get('delivery_charge') ?? '').trim();
  const patch: Record<string, unknown> = { status, payment_status: pay };
  if (dc !== '' && Number.isFinite(Number(dc)) && Number(dc) >= 0) {
    const { data: o } = await supabase.from('orders').select('subtotal,discount').eq('id', id).single();
    if (o) { patch.delivery_charge = Number(dc); patch.total = Number(o.subtotal) - Number(o.discount) + Number(dc); }
  }
  await supabase.from('orders').update(patch).eq('id', id);
  revalidatePath('/admin', 'layout');
  redirect('/admin/orders?saved=1');
}
