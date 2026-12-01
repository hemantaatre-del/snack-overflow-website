import { NextResponse } from 'next/server';
import { z } from 'zod';
import { serviceClient } from '@/lib/supabase/service';
import { DEFAULTS, type Settings } from '@/lib/settings';
import { applyCoupon } from '@/lib/coupons';
import { buildOrderMessage, waLink } from '@/lib/whatsapp';

const phone = z.string().transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+?91|0)/, ''))
  .refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number');

const Body = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  phone,
  fulfilment: z.enum(['delivery', 'pickup']),
  address: z.string().trim().max(300).optional(),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code').optional().or(z.literal('')),
  notes: z.string().trim().max(300).optional(),
  coupon: z.string().trim().max(30).optional(),
  website: z.string().max(0).optional(), // honeypot: real users leave this empty
  items: z.array(z.object({ id: z.string().uuid(), qty: z.number().int().min(1).max(50) })).min(1, 'Your cart is empty').max(30),
}).superRefine((v, ctx) => {
  if (v.fulfilment === 'delivery') {
    if (!v.address || v.address.length < 8) ctx.addIssue({ code: 'custom', path: ['address'], message: 'Enter your full delivery address' });
    if (!v.pincode) ctx.addIssue({ code: 'custom', path: ['pincode'], message: 'Enter your PIN code' });
  }
});

const ref = () => {
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0');
  return `SO-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
};

export async function POST(req: Request) {
  let json: unknown;
  try { json = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const b = parsed.data;

  try {
    const db = serviceClient();
    const { data: setRows } = await db.from('settings').select('key,value');
    const s = { ...DEFAULTS } as Record<string, unknown>;
    setRows?.forEach((r) => (s[r.key] = r.value));
    const cfg = s as unknown as Settings;
    if (b.fulfilment === 'pickup' && !cfg.pickup_enabled) return NextResponse.json({ error: 'Pickup is not available right now' }, { status: 400 });

    // Prices and stock always come from the database, never from the browser.
    const ids = [...new Set(b.items.map((i) => i.id))];
    const { data: prods, error: pe } = await db.from('products').select('id,name,price,stock').in('id', ids).eq('is_active', true).eq('is_archived', false);
    if (pe) throw pe;
    const lines: { id: string; name: string; qty: number; price: number }[] = [];
    for (const it of b.items) {
      const p = prods?.find((x) => x.id === it.id);
      if (!p) return NextResponse.json({ error: 'An item in your cart is no longer available. Please remove it and try again.' }, { status: 409 });
      if (p.stock < it.qty) return NextResponse.json({ error: `Only ${p.stock} of ${p.name} left in stock` }, { status: 409 });
      lines.push({ id: p.id, name: p.name, qty: it.qty, price: Number(p.price) });
    }
    const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
    let discount = 0, couponCode: string | undefined;
    if (b.coupon) {
      const c = await applyCoupon(db, b.coupon, subtotal);
      if (!c.ok) return NextResponse.json({ error: c.error }, { status: 400 });
      discount = c.discount; couponCode = c.code;
    }
    const deliveryCharge = b.fulfilment === 'pickup' ? 0 : null; // null = to be confirmed

    let order: { id: string; reference: string } | null = null;
    for (let i = 0; i < 4 && !order; i++) {
      const { data, error } = await db.from('orders').insert({
        reference: ref(), customer_name: b.name, phone: `+91${b.phone}`, address: b.address || null, pincode: b.pincode || null,
        fulfilment: b.fulfilment, notes: b.notes || null, subtotal, delivery_charge: deliveryCharge, discount, coupon_code: couponCode ?? null, total: subtotal - discount,
      }).select('id,reference').single();
      if (!error) order = data; else if (error.code !== '23505') throw error;
    }
    if (!order) throw new Error('Could not allocate order reference');
    const { error: ie } = await db.from('order_items').insert(lines.map((l) => ({ order_id: order!.id, product_id: l.id, name: l.name, unit_price: l.price, qty: l.qty })));
    if (ie) { await db.from('orders').delete().eq('id', order.id); throw ie; }

    const message = buildOrderMessage({
      reference: order.reference, saved: true, name: b.name, phone: `+91 ${b.phone}`, fulfilment: b.fulfilment,
      address: b.address, pincode: b.pincode, notes: b.notes, items: lines, subtotal, discount, coupon: couponCode,
      deliveryCharge: cfg.delivery_charge, deliveryRadiusKm: cfg.delivery_radius_km,
    });
    return NextResponse.json({ reference: order.reference, whatsappUrl: waLink(cfg.whatsapp, message) });
  } catch (e) {
    console.error('order failed', e);
    return NextResponse.json({ error: 'We could not save your order. You can still send it on WhatsApp.' }, { status: 500 });
  }
}
