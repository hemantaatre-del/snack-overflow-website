import { createClient } from '@/lib/supabase/server';
import { Check, Field, Notice } from '@/components/admin/Field';
import { deleteCategory, saveCategory } from '../../actions-content';

type C = { id: string; name: string; slug: string; description: string | null; sort_order: number; is_active: boolean };
export default async function Categories({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams, db = await createClient();
  const { data } = await db.from('categories').select('*').order('sort_order');
  const Form = ({ c }: { c?: C }) => (
    <form action={saveCategory} className="grid gap-3 sm:grid-cols-2"><input type="hidden" name="id" value={c?.id ?? ''} />
      <Field name="name" label="Name" def={c?.name} req /><Field name="sort_order" label="Order" type="number" def={c?.sort_order ?? 0} />
      <div className="sm:col-span-2"><Field name="description" label="Description" def={c?.description} /></div>
      <Check name="is_active" label="Visible on website" def={c?.is_active ?? true} /><div className="sm:col-span-2"><button className="btn-green">{c ? 'Save category' : 'Add category'}</button></div></form>);
  return (
    <div className="max-w-3xl"><h1 className="text-3xl">Categories</h1><Notice {...sp} />
      <section className="card mt-4"><h2 className="mb-3 text-xl">New category</h2><Form /></section>
      <ul className="mt-6 space-y-3">{(data as C[] | null)?.map((c) => (
        <li key={c.id} className="card"><details><summary className="cursor-pointer text-sm"><strong>{c.name}</strong> · {c.is_active ? 'Visible' : 'Hidden'}</summary>
          <div className="mt-3"><Form c={c} /><form action={deleteCategory} className="mt-3"><input type="hidden" name="id" value={c.id} /><button className="text-sm font-bold text-red-700 underline">Delete category</button><span className="ml-2 text-xs text-ink/60">Its products stay, but become uncategorised.</span></form></div></details></li>))}</ul>
    </div>
  );
}
