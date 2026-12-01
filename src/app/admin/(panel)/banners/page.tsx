import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { imageUrl } from '@/lib/format';
import { Check, Field, Notice } from '@/components/admin/Field';
import { deleteBanner, saveBanner } from '../../actions-content';

type B = { id: string; title: string | null; subtitle: string | null; image_path: string | null; link: string | null; sort_order: number; is_active: boolean };
export default async function Banners({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams, db = await createClient();
  const { data } = await db.from('banners').select('*').order('sort_order');
  const Form = ({ b }: { b?: B }) => (
    <form action={saveBanner} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={b?.id ?? ''} />
      <Field name="title" label="Title" def={b?.title} /><Field name="subtitle" label="Subtitle" def={b?.subtitle} />
      <Field name="link" label="Link (e.g. /shop?category=khakhra)" def={b?.link} /><Field name="sort_order" label="Order (small numbers first)" type="number" def={b?.sort_order ?? 0} />
      <div className="sm:col-span-2"><label className="label" htmlFor={`img-${b?.id ?? 'new'}`}>Background photo (optional, JPG/PNG/WebP up to 2 MB)</label><input id={`img-${b?.id ?? 'new'}`} name="image" type="file" accept="image/jpeg,image/png,image/webp" className="input" /></div>
      <Check name="is_active" label="Show on homepage" def={b?.is_active ?? true} /><div className="sm:col-span-2"><button className="btn-green">{b ? 'Save banner' : 'Add banner'}</button></div>
    </form>);
  return (
    <div className="max-w-3xl"><h1 className="text-3xl">Homepage banners</h1><Notice {...sp} />
      <section className="card mt-4"><h2 className="mb-3 text-xl">New banner</h2><Form /></section>
      <ul className="mt-6 space-y-3">{(data as B[] | null)?.map((b) => (
        <li key={b.id} className="card"><details><summary className="flex cursor-pointer items-center gap-3 text-sm">{b.image_path && <span className="relative h-10 w-16 overflow-hidden rounded"><Image src={imageUrl(b.image_path)!} alt="" fill sizes="64px" className="object-cover" /></span>}<strong>{b.title ?? 'Untitled'}</strong><span>{b.is_active ? 'Shown' : 'Hidden'}</span></summary>
          <div className="mt-3"><Form b={b} /><form action={deleteBanner} className="mt-3"><input type="hidden" name="id" value={b.id} /><button className="text-sm font-bold text-red-700 underline">Delete banner</button></form></div></details></li>))}</ul>
    </div>
  );
}
