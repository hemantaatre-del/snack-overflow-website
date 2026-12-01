import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { inr } from '@/lib/format';
import { getSettings } from '@/lib/settings';
import { ORDER_STATUSES } from '@/lib/types';
import { waLink } from '@/lib/whatsapp';
import { updateOrder } from '../../actions';

type Order = {
  id: string; reference: string; customer_name: string; phone: string; address: string | null; pincode: string | null; fulfilment: string; notes: string | null;
  subtotal: number; delivery_charge: number | null; total: number; status: string; payment_status: string; created_at: string;
  items: { id: string; name: string; qty: number; unit_price: number }[];
};

export default async function Orders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; saved?: string }> }) {
  const sp = await searchParams;
  const [supabase, s] = [await createClient(), await getSettings()];
  let query = supabase.from('orders').select('*, items:order_items(id,name,qty,unit_price)').order('created_at', { ascending: false }).limit(200);
  if (sp.status && (ORDER_STATUSES as readonly string[]).includes(sp.status)) query = query.eq('status', sp.status);
  const q = (sp.q ?? '').trim().replace(/[%,()*]/g, '');
  if (q) query = query.or(`reference.ilike.%${q}%,customer_name.ilike.%${q}%,phone.ilike.%${q}%`);
  const { data } = await query;
  const orders = (data ?? []) as unknown as Order[];
  const exportQs = new URLSearchParams({ ...(sp.status ? { status: sp.status } : {}), ...(q ? { q } : {}) }).toString();

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl">Orders</h1><a href={`/admin/orders/export?${exportQs}`} className="btn-ghost ml-auto">Export CSV</a></div>
      <form className="card mt-4 flex flex-wrap items-end gap-3" role="search">
        <div><label className="label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={sp.q} placeholder="Reference, name or phone" className="input" /></div>
        <div><label className="label" htmlFor="status">Status</label><select id="status" name="status" defaultValue={sp.status ?? ''} className="input"><option value="">All</option>{ORDER_STATUSES.map((x) => <option key={x}>{x}</option>)}</select></div>
        <button className="btn-primary">Filter</button>
      </form>
      {sp.saved && <p role="status" className="mt-3 rounded-xl bg-leaf-soft p-3 text-sm">Order updated.</p>}
      {orders.length === 0 && <p className="mt-6 text-ink/60">No orders match. New requests appear here as soon as customers place them.</p>}
      <ul className="mt-4 space-y-3">{orders.map((o) => (
        <li key={o.id} className="card">
          <details>
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <strong>{o.reference}</strong><span>{o.customer_name}</span><span>{inr(Number(o.total))}{o.delivery_charge === null && o.fulfilment === 'delivery' ? ' + delivery' : ''}</span>
              <span className="rounded-full bg-sun-soft px-2 py-0.5 text-xs font-bold">{o.status}</span><span className="text-xs text-ink/60">{o.payment_status}</span>
              <span className="ml-auto text-xs text-ink/50">{new Date(o.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span>
            </summary>
            <div className="mt-3 grid gap-4 border-t border-ink/10 pt-3 text-sm md:grid-cols-2">
              <div>
                <p><strong>Phone:</strong> {o.phone}</p>
                <p><strong>{o.fulfilment === 'pickup' ? 'Pickup' : 'Deliver to:'}</strong> {o.address} {o.pincode}</p>
                {o.notes && <p><strong>Notes:</strong> {o.notes}</p>}
                <ul className="mt-2 list-inside list-disc">{o.items.map((i) => <li key={i.id}>{i.name} × {i.qty} ({inr(Number(i.unit_price))})</li>)}</ul>
                <a href={waLink(o.phone.replace(/\D/g, ''), `Hi ${o.customer_name}, this is Snack Overflow about your order ${o.reference}.`)} target="_blank" rel="noopener noreferrer" className="btn-green mt-3">Message on WhatsApp</a>
              </div>
              <form action={updateOrder} className="space-y-3">
                <input type="hidden" name="id" value={o.id} />
                <div><label className="label">Status</label><select name="status" defaultValue={o.status} className="input">{ORDER_STATUSES.map((x) => <option key={x}>{x}</option>)}</select></div>
                <div><label className="label">Payment</label><select name="payment_status" defaultValue={o.payment_status} className="input"><option>Unpaid</option><option>Paid</option></select></div>
                {o.fulfilment === 'delivery' && <div><label className="label">Delivery charge ₹ (default {inr(s.delivery_charge)} beyond {s.delivery_radius_km} km)</label><input name="delivery_charge" type="number" min="0" step="1" defaultValue={o.delivery_charge ?? ''} className="input" /></div>}
                <button className="btn-primary">Save order</button>
              </form>
            </div>
          </details>
        </li>))}</ul>
      <p className="mt-6 text-xs"><Link href="/admin" className="underline">Back to dashboard</Link></p>
    </div>
  );
}
