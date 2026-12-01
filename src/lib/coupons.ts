import type { SupabaseClient } from '@supabase/supabase-js';

export type CouponResult = { ok: true; code: string; discount: number } | { ok: false; error: string };

/** Validates a coupon against the database. Call with the service client; coupons are not publicly readable. */
export async function applyCoupon(db: SupabaseClient, raw: string, subtotal: number): Promise<CouponResult> {
  const code = raw.trim().toUpperCase();
  const { data: c } = await db.from('coupons').select('*').eq('code', code).eq('is_active', true).maybeSingle();
  const now = Date.now();
  if (!c || (c.starts_at && new Date(c.starts_at).getTime() > now) || (c.ends_at && new Date(c.ends_at).getTime() < now)) return { ok: false, error: 'This coupon code is not valid' };
  if (subtotal < Number(c.min_subtotal ?? 0)) return { ok: false, error: `Add items worth ₹${c.min_subtotal} or more to use this coupon` };
  let d = c.percent_off ? (subtotal * c.percent_off) / 100 : Number(c.amount_off ?? 0);
  d = Math.min(Math.round(d * 100) / 100, subtotal);
  return d > 0 ? { ok: true, code, discount: d } : { ok: false, error: 'This coupon code is not valid' };
}
