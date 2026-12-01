import { NextResponse } from 'next/server';
import { z } from 'zod';
import { serviceClient } from '@/lib/supabase/service';
import { applyCoupon } from '@/lib/coupons';

const Body = z.object({ code: z.string().trim().min(1).max(30), subtotal: z.number().min(0).max(1e6) });
export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Enter a coupon code' }, { status: 400 });
  const r = await applyCoupon(serviceClient(), p.data.code, p.data.subtotal); // preview only; the order route re-checks
  return r.ok ? NextResponse.json({ code: r.code, discount: r.discount }) : NextResponse.json({ error: r.error }, { status: 400 });
}
