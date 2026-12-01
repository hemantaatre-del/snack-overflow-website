'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { parseIst, requireAdmin } from '@/lib/admin';
import { slugify } from '@/lib/format';

const done = (path: string, err?: string) => { revalidatePath('/', 'layout'); redirect(`${path}?${err ? 'error=' + encodeURIComponent(err) : 'saved=1'}`); };
const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const numOrNull = (f: FormData, k: string) => (str(f, k) === '' ? null : Number(str(f, k)));

// ───── Site settings ─────
const NUM = ['delivery_charge', 'delivery_radius_km', 'low_stock_threshold'], BOOL = ['pickup_enabled'];
const TEXT = ['announcement', 'hero_title', 'hero_subtitle', 'whatsapp', 'instagram', 'address', 'footer_text', 'about', 'delivery_policy', 'privacy_policy', 'terms'];
export async function saveSettings(f: FormData) {
  const db = await requireAdmin();
  const wa = str(f, 'whatsapp').replace(/\D/g, '');
  if (!/^91[6-9]\d{9}$/.test(wa)) return done('/admin/settings', 'WhatsApp number must look like 919403386369 (91 + 10 digits)');
  const ig = str(f, 'instagram');
  if (ig && !/^https:\/\//.test(ig)) return done('/admin/settings', 'Instagram link must start with https://');
  const rows = [
    ...TEXT.map((k) => ({ key: k, value: k === 'whatsapp' ? wa : str(f, k) })),
    ...NUM.map((k) => ({ key: k, value: Math.max(0, Number(str(f, k)) || 0) })),
    ...BOOL.map((k) => ({ key: k, value: f.get(k) === 'on' })),
  ];
  const { error } = await db.from('settings').upsert(rows, { onConflict: 'key' });
  return done('/admin/settings', error?.message);
}

// ───── Combo offers ─────
const Offer = z.object({ title: z.string().min(2).max(80), description: z.string().max(300), price: z.coerce.number().min(0) });
export async function saveOffer(f: FormData) {
  const db = await requireAdmin();
  const p = Offer.safeParse({ title: str(f, 'title'), description: str(f, 'description'), price: str(f, 'price') });
  if (!p.success) return done('/admin/offers', 'Enter a title and a valid price');
  const row = { ...p.data, product_ids: f.getAll('product_ids').map(String), starts_at: parseIst(f.get('starts_at')), ends_at: parseIst(f.get('ends_at')), is_active: f.get('is_active') === 'on' };
  const id = str(f, 'id');
  const { error } = id ? await db.from('offers').update(row).eq('id', id) : await db.from('offers').insert(row);
  return done('/admin/offers', error?.message);
}
export async function deleteOffer(f: FormData) { const db = await requireAdmin(); await db.from('offers').delete().eq('id', str(f, 'id')); return done('/admin/offers'); }

// ───── Coupons ─────
export async function saveCoupon(f: FormData) {
  const db = await requireAdmin();
  const code = str(f, 'code').toUpperCase(), pct = numOrNull(f, 'percent_off'), amt = numOrNull(f, 'amount_off');
  if (!/^[A-Z0-9]{3,20}$/.test(code)) return done('/admin/coupons', 'Code: 3–20 letters or digits, no spaces');
  if ((pct == null) === (amt == null)) return done('/admin/coupons', 'Fill either “percent off” or “amount off”, not both');
  if (pct != null && (!Number.isInteger(pct) || pct < 1 || pct > 100)) return done('/admin/coupons', 'Percent must be a whole number from 1 to 100');
  if (amt != null && !(amt > 0)) return done('/admin/coupons', 'Amount must be more than 0');
  const row = { code, percent_off: pct, amount_off: amt, min_subtotal: numOrNull(f, 'min_subtotal') ?? 0, starts_at: parseIst(f.get('starts_at')), ends_at: parseIst(f.get('ends_at')), is_active: f.get('is_active') === 'on' };
  const id = str(f, 'id');
  const { error } = id ? await db.from('coupons').update(row).eq('id', id) : await db.from('coupons').insert(row);
  return done('/admin/coupons', error?.code === '23505' ? 'That coupon code already exists' : error?.message);
}
export async function deleteCoupon(f: FormData) { const db = await requireAdmin(); await db.from('coupons').delete().eq('id', str(f, 'id')); return done('/admin/coupons'); }

// ───── Banners ─────
export async function saveBanner(f: FormData) {
  const db = await requireAdmin();
  const id = str(f, 'id');
  const row: Record<string, unknown> = { title: str(f, 'title') || null, subtitle: str(f, 'subtitle') || null, link: str(f, 'link') || null, sort_order: Number(str(f, 'sort_order')) || 0, is_active: f.get('is_active') === 'on' };
  const file = f.get('image');
  if (file instanceof File && file.size > 0) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) return done('/admin/banners', 'Use a JPG, PNG or WebP under 2 MB');
    const path = `banners/${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'}`;
    const up = await db.storage.from('product-images').upload(path, file, { contentType: file.type });
    if (up.error) return done('/admin/banners', up.error.message);
    row.image_path = path;
  }
  const { error } = id ? await db.from('banners').update(row).eq('id', id) : await db.from('banners').insert(row);
  return done('/admin/banners', error?.message);
}
export async function deleteBanner(f: FormData) { const db = await requireAdmin(); await db.from('banners').delete().eq('id', str(f, 'id')); return done('/admin/banners'); }

// ───── Reviews & testimonials ─────
export async function setReview(f: FormData) {
  const db = await requireAdmin();
  await db.from('reviews').update({ is_approved: f.get('approve') === '1' }).eq('id', str(f, 'id')); return done('/admin/reviews');
}
export async function deleteReview(f: FormData) { const db = await requireAdmin(); await db.from('reviews').delete().eq('id', str(f, 'id')); return done('/admin/reviews'); }
export async function addTestimonial(f: FormData) {
  const db = await requireAdmin();
  const rating = Number(str(f, 'rating'));
  if (str(f, 'author').length < 2 || str(f, 'body').length < 5 || !(rating >= 1 && rating <= 5)) return done('/admin/reviews', 'Enter a name, a rating and the testimonial text');
  const { error } = await db.from('reviews').insert({ product_id: null, author: str(f, 'author'), rating, body: str(f, 'body'), is_approved: true });
  return done('/admin/reviews', error?.message);
}

// ───── Categories ─────
export async function saveCategory(f: FormData) {
  const db = await requireAdmin();
  const name = str(f, 'name'), id = str(f, 'id');
  if (name.length < 2) return done('/admin/categories', 'Enter a category name');
  const row: Record<string, unknown> = { name, description: str(f, 'description') || null, sort_order: Number(str(f, 'sort_order')) || 0, is_active: f.get('is_active') === 'on' };
  if (!id) row.slug = slugify(name);
  const { error } = id ? await db.from('categories').update(row).eq('id', id) : await db.from('categories').insert(row);
  return done('/admin/categories', error?.code === '23505' ? 'A category with that name already exists' : error?.message);
}
export async function deleteCategory(f: FormData) { const db = await requireAdmin(); await db.from('categories').delete().eq('id', str(f, 'id')); return done('/admin/categories'); }
