import { createClient } from '@/lib/supabase/server';
import { toIstInput } from '@/lib/admin';
import { inr } from '@/lib/format';
import { Check, Field, Notice } from '@/components/admin/Field';
import { deleteOffer, saveOffer } from '../../actions-content';

type O = { id: string; title: string; description: string | null; price: number; product_ids: string[]; starts_at: string | null; ends_at: string | null; is_active: boolean };
export default async function Offers({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams, db = await createClient();
  const [{ data: offers }, { data: prods }] = await Promise.all([db.from('offers').select('*').order('created_at', { ascending: false }), db.from('products').select('id,name,price').eq('is_archived', false).order('name')]);
  const Form = ({ o }: { o?: O }) => (
    <form action={saveOffer} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={o?.id ?? ''} />
      <Field name="title" label="Combo name" def={o?.title} req /><Field name="price" label="Combo price ₹" type="number" step="0.01" def={o?.price} req />
      <div className="sm:col-span-2"><Field name="description" label="Short description" def={o?.description} /></div>
      <fieldset className="sm:col-span-2"><legend className="label">Products in this combo</legend>
        <div className="grid max-h-48 gap-1 overflow-y-auto rounded-xl border border-ink/15 bg-white p-2 sm:grid-cols-2">{prods?.map((p) => (
          <label key={p.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="product_ids" value={p.id} defaultChecked={o?.product_ids.includes(p.id)} className="accent-[#2E7D4F]" />{p.name} ({inr(Number(p.price))})</label>))}</div></fieldset>
      <Field name="starts_at" label="Starts (India time, optional)" type="datetime-local" def={toIstInput(o?.starts_at ?? null)} /><Field name="ends_at" label="Ends (optional)" type="datetime-local" def={toIstInput(o?.ends_at ?? null)} />
      <Check name="is_active" label="Show on homepage" def={o?.is_active ?? true} /><div className="sm:col-span-2"><button className="btn-green">{o ? 'Save combo' : 'Add combo'}</button></div>
    </form>);
  return (
    <div className="max-w-3xl"><h1 className="text-3xl">Combo offers</h1><Notice {...sp} />
      <section className="card mt-4"><h2 className="mb-3 text-xl">New combo</h2><Form /></section>
      <ul className="mt-6 space-y-3">{(offers as O[] | null)?.map((o) => (
        <li key={o.id} className="card"><details><summary className="cursor-pointer text-sm"><strong>{o.title}</strong> · {inr(Number(o.price))} · {o.is_active ? 'Active' : 'Hidden'}</summary>
          <div className="mt-3"><Form o={o} /><form action={deleteOffer} className="mt-3"><input type="hidden" name="id" value={o.id} /><button className="text-sm font-bold text-red-700 underline">Delete combo</button></form></div></details></li>))}</ul>
      <p className="mt-4 text-xs text-ink/60">Combos appear on the homepage with an “Order this combo” WhatsApp button. Schedule them with start and end times; outside the window they hide automatically.</p>
    </div>
  );
}
