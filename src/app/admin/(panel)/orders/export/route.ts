import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const cell = (v: unknown) => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;           // block spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: ok } = user ? await supabase.rpc('is_admin') : { data: false };
  if (!ok) return new NextResponse('Forbidden', { status: 403 });

  const status = req.nextUrl.searchParams.get('status'), q = (req.nextUrl.searchParams.get('q') ?? '').replace(/[%,()*]/g, '');
  let query = supabase.from('orders').select('*, items:order_items(name,qty,unit_price)').order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  if (q) query = query.or(`reference.ilike.%${q}%,customer_name.ilike.%${q}%,phone.ilike.%${q}%`);
  const { data } = await query;

  const head = ['Reference', 'Date', 'Customer', 'Phone', 'Fulfilment', 'Address', 'PIN', 'Items', 'Subtotal', 'Delivery', 'Total', 'Status', 'Payment', 'Notes'];
  const rows = (data ?? []).map((o) => [
    o.reference, new Date(o.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), o.customer_name, o.phone, o.fulfilment, o.address, o.pincode,
    (o.items as { name: string; qty: number }[]).map((i) => `${i.name} x${i.qty}`).join('; '),
    o.subtotal, o.delivery_charge ?? 'TBC', o.total, o.status, o.payment_status, o.notes,
  ]);
  const csv = '\uFEFF' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
