import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { bulkUpdate } from '../../actions';

type Row = { id: string; name: string; sku: string; mrp: number; price: number; stock: number; is_active: boolean; is_archived: boolean; category: { name: string } | null };

export default async function Products({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; archived?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from('products').select('id,name,sku,mrp,price,stock,is_active,is_archived,category:categories(name)').order('created_at');
  const rows = ((data ?? []) as unknown as Row[]).filter((r) => (sp.archived ? r.is_archived : !r.is_archived));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">Products</h1>
        <Link href="/admin/products/new" className="btn-primary ml-auto">Add product</Link>
        <Link href={sp.archived ? '/admin/products' : '/admin/products?archived=1'} className="btn-ghost">{sp.archived ? 'Show active list' : 'Show archived'}</Link>
      </div>
      {sp.saved && <p role="status" className="mt-3 rounded-xl bg-leaf-soft p-3 text-sm">Saved. Changes are live on the website.</p>}
      {sp.error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{sp.error}</p>}
      <form action={bulkUpdate} className="mt-4">
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/5">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream-deep text-xs"><tr><th className="p-3">Product</th><th>Category</th><th>MRP ₹</th><th>Price ₹</th><th>Stock</th><th>Status</th><th /></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-t border-ink/10">
                <td className="p-3"><input type="hidden" name="id" value={r.id} /><strong>{r.name}</strong><br /><span className="text-xs text-ink/50">{r.sku}</span></td>
                <td>{r.category?.name ?? '—'}</td>
                <td><input aria-label={`MRP for ${r.name}`} name={`mrp_${r.id}`} type="number" min="0" step="0.01" defaultValue={r.mrp} className="input !w-20" /></td>
                <td><input aria-label={`Price for ${r.name}`} name={`price_${r.id}`} type="number" min="0" step="0.01" defaultValue={r.price} className="input !w-20" /></td>
                <td><input aria-label={`Stock for ${r.name}`} name={`stock_${r.id}`} type="number" min="0" step="1" defaultValue={r.stock} className="input !w-20" /></td>
                <td>{r.is_archived ? 'Archived' : !r.is_active ? 'Hidden' : r.stock <= 0 ? 'Out of stock' : 'Live'}</td>
                <td className="pr-3 text-right"><Link href={`/admin/products/${r.id}`} className="font-bold text-brand underline">Edit</Link></td>
              </tr>))}</tbody>
          </table>
        </div>
        {rows.length > 0 && <button className="btn-green mt-4">Save all prices and stock</button>}
      </form>
    </div>
  );
}
