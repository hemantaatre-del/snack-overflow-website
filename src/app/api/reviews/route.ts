import { NextResponse } from 'next/server';
import { z } from 'zod';
import { serviceClient } from '@/lib/supabase/service';

const Body = z.object({
  productId: z.string().uuid(), author: z.string().trim().min(2, 'Enter your name').max(60),
  rating: z.number().int().min(1).max(5), body: z.string().trim().min(5, 'Write a few words').max(600),
  website: z.string().max(0).optional(), // honeypot
});
export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: p.error.issues[0].message }, { status: 400 });
  const { error } = await serviceClient().from('reviews').insert({ product_id: p.data.productId, author: p.data.author, rating: p.data.rating, body: p.data.body, is_approved: false });
  if (error) return NextResponse.json({ error: 'Could not save your review' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
