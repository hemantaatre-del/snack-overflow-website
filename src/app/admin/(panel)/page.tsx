import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { inr } from '@/lib/format';
import { getSettings } from '@/lib/settings';

const COUNTED = ['Confirmed', 'Preparing', 'Dispatched', 'Delivered'];

export default async function Dashboard() {
  const supabase = await createClient();
  const [s, { data: products }, { data: orders }, { data: items }] = await Promise.all([
    getSettings(),
    supabase.from('products').select('id,name,stock,is_active,is_archived'),
    supabase.from('orders').select('id,reference,customer_name,status,total,created_at').order('created_at', { ascending: false }),
    supabase.from('order_items').select('name,qty,orders!inner(status)'),
  ]);
  const live = (products ?? []).filter((p) => !p.is_archived);
  const active = live.filter((p) => p.is_active);
  const low = active.filter((p) => p.stock > 0 && p.stock <= s.low_stock_threshold);
  const out = active.filter((p) => p.stock <= 0);
  const o = orders ?? [];
  const sales = o.filter((x) => COUNTED.includes(x.status)).reduce((n, x) => n + Number(x.total), 0);
  const sold = new Map<string, number>();
  (items as unknown as { name: string; qty: number; orders: { status: string } | { status: string }[] }[] ?? []).forEach((i) => {
    const st = Array.isArray(i.orders) ? i.orders[0]?.status : i.orders?.status;
    if (st && COUNTED.includes(st)) sold.set(i.name, (sold.get(i.name) ?? 0) + i.qty);
  });
  const top = [...sold.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const stats: [string, string | number, string?][] = [
    ['Total products', live.length], ['Active products', active.length], ['Low stock', low.length, '/admin/products'], ['Out of stock', out.length, '/admin/products'],
    ['Order requests', o.length, '/admin/orders'], ['New / pending', o.filter((x) => x.status === 'New').length, '/admin/orders?status=New'],
    ['Completed', o.filter((x) => x.status === 'Delivered').length], ['Sales (confirmed orders)', inr(sales)],
  ];
  return (
    <div className="space-y-8">
      <h1 className="text-3xl">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([k, v, href]) => {
          const inner = <><p className="text-xs font-bold text-ink/60">{k}</p><p className="mt-1 font-display text-3xl font-extrabold">{v}</p></>;
          return href ? <Link key={k} href={href} className="card hover:ring-brand">{inner}</Link> : <div key={k} className="card">{inner}</div>;
        })}
      </div>
      <p className="-mt-4 text-xs text-ink/60">Sales count only Confirmed, Preparing, Dispatched and Delivered orders. New requests and cancelled orders are excluded.</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card"><h2 className="text-xl">Recent orders</h2>
          {o.length === 0 ? <p className="mt-2 text-sm text-ink/60">No order requests yet.</p> : (
            <ul className="mt-2 divide-y divide-ink/10 text-sm">{o.slice(0, 6).map((x) => (
              <li key={x.id} className="flex justify-between py-2"><span><strong>{x.reference}</strong> · {x.customer_name}</span><span>{inr(Number(x.total))} · {x.status}</span></li>))}</ul>)}
        </section>
        <section className="card"><h2 className="text-xl">Bestselling products</h2>
          {top.length === 0 ? <p className="mt-2 text-sm text-ink/60">Shows up once you have confirmed orders.</p> : (
            <ol className="mt-2 divide-y divide-ink/10 text-sm">{top.map(([n, q]) => <li key={n} className="flex justify-between py-2"><span>{n}</span><span>{q} sold</span></li>)}</ol>)}
        </section>
      </div>
    </div>
  );
}
