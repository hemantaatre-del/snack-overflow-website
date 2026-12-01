import { createClient } from '@/lib/supabase/server';
import { toIstInput } from '@/lib/admin';
import { Check, Field, Notice } from '@/components/admin/Field';
import { deleteCoupon, saveCoupon } from '../../actions-content';

type C = { id: string; code: string; percent_off: number | null; amount_off: number | null; min_subtotal: number | null; starts_at: string | null; ends_at: string | null; is_active: boolean };
export default async function Coupons({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams, db = await createClient();
  const { data } = await db.from('coupons').select('*').order('code');
  const Form = ({ c }: { c?: C }) => (
    <form action={saveCoupon} className="grid gap-3 sm:grid-cols-3">
      <input type="hidden" name="id" value={c?.id ?? ''} />
      <Field name="code" label="Code" def={c?.code} req /><Field name="percent_off" label="Percent off" type="number" def={c?.percent_off} /><Field name="amount_off" label="OR amount off ₹" type="number" step="0.01" def={c?.amount_off} />
      <Field name="min_subtotal" label="Minimum order ₹" type="number" def={c?.min_subtotal ?? 0} /><Field name="starts_at" label="Starts (IST)" type="datetime-local" def={toIstInput(c?.starts_at ?? null)} /><Field name="ends_at" label="Ends (IST)" type="datetime-local" def={toIstInput(c?.ends_at ?? null)} />
      <Check name="is_active" label="Active" def={c?.is_active ?? true} /><div className="sm:col-span-3"><button className="btn-green">{c ? 'Save coupon' : 'Add coupon'}</button></div>
    </form>);
  return (
    <div className="max-w-3xl"><h1 className="text-3xl">Coupons</h1><Notice {...sp} />
      <section className="card mt-4"><h2 className="mb-3 text-xl">New coupon</h2><Form /></section>
      <ul className="mt-6 space-y-3">{(data as C[] | null)?.map((c) => (
        <li key={c.id} className="card"><details><summary className="cursor-pointer text-sm"><strong>{c.code}</strong> · {c.percent_off ? `${c.percent_off}% off` : `₹${c.amount_off} off`} · {c.is_active ? 'Active' : 'Off'}</summary>
          <div className="mt-3"><Form c={c} /><form action={deleteCoupon} className="mt-3"><input type="hidden" name="id" value={c.id} /><button className="text-sm font-bold text-red-700 underline">Delete coupon</button></form></div></details></li>))}</ul>
    </div>
  );
}
