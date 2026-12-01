import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { imageUrl } from '@/lib/format';
import { deleteImage, deleteProduct, makePrimary, saveProduct, setArchived } from '../../../actions';

type P = {
  id: string; sku: string; name: string; category_id: string | null; flavour: string | null; description: string | null; ingredients: string | null;
  nutrition: { basis?: string; rows: { label: string; value: string }[] } | null; net_weight: string | null; mrp: number; price: number; stock: number;
  best_before: string | null; storage_info: string | null; is_active: boolean; is_archived: boolean; is_featured: boolean; is_bestseller: boolean;
  seo_title: string | null; seo_description: string | null; images: { id: string; path: string; sort_order: number }[];
};

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data: cats } = await supabase.from('categories').select('id,name').order('sort_order');
  let p: P | null = null;
  if (id !== 'new') {
    const { data } = await supabase.from('products').select('*, images:product_images(id,path,sort_order)').eq('id', id).maybeSingle();
    if (!data) notFound();
    p = data as unknown as P;
  }
  const imgs = [...(p?.images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const T = ({ name, label, def, type = 'text', req = false, step }: { name: string; label: string; def?: string | number | null; type?: string; req?: boolean; step?: string }) => (
    <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type={type} step={step} min={type === 'number' ? 0 : undefined} required={req} defaultValue={def ?? ''} className="input" /></div>
  );
  const C = ({ name, label, def }: { name: string; label: string; def: boolean }) => (
    <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name={name} defaultChecked={def} className="h-4 w-4 accent-[#2E7D4F]" />{label}</label>
  );
  return (
    <div className="max-w-3xl">
      <Link href="/admin/products" className="text-sm font-bold text-brand underline">Back to products</Link>
      <h1 className="mt-2 text-3xl">{p ? `Edit ${p.name}` : 'Add product'}</h1>
      {sp.saved && <p role="status" className="mt-3 rounded-xl bg-leaf-soft p-3 text-sm">Saved. Changes are live on the website.</p>}
      {sp.error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{sp.error}</p>}

      <form action={saveProduct} className="card mt-4 grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={p?.id ?? ''} />
        <T name="name" label="Product name" def={p?.name} req /><T name="sku" label="SKU (unique)" def={p?.sku} req />
        <div><label className="label" htmlFor="category_id">Category</label>
          <select id="category_id" name="category_id" defaultValue={p?.category_id ?? ''} className="input"><option value="">None</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <T name="flavour" label="Flavour" def={p?.flavour} /><T name="net_weight" label="Net weight (e.g. 200 g)" def={p?.net_weight} />
        <T name="stock" label="Stock quantity" type="number" def={p?.stock ?? 0} req step="1" />
        <T name="mrp" label="MRP ₹" type="number" step="0.01" def={p?.mrp} req /><T name="price" label="Selling price ₹" type="number" step="0.01" def={p?.price} req />
        <div className="sm:col-span-2"><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={p?.description ?? ''} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="ingredients">Ingredients</label><textarea id="ingredients" name="ingredients" rows={2} defaultValue={p?.ingredients ?? ''} className="input" /></div>
        <T name="best_before" label="Best before" def={p?.best_before} /><T name="storage_info" label="Storage" def={p?.storage_info} />
        <T name="nutrition_basis" label="Nutrition basis (e.g. per 100 g)" def={p?.nutrition?.basis} />
        <div className="sm:col-span-2"><label className="label" htmlFor="nutrition_rows">Nutrition rows, one per line as “Label: value”</label>
          <textarea id="nutrition_rows" name="nutrition_rows" rows={4} placeholder={'Energy: 380 kcal\nProtein: 18 g'} defaultValue={p?.nutrition?.rows.map((r) => `${r.label}: ${r.value}`).join('\n') ?? ''} className="input" />
          <p className="mt-1 text-xs text-ink/60">Only enter values copied from the printed label.</p></div>
        <T name="seo_title" label="SEO title" def={p?.seo_title} /><T name="seo_description" label="SEO description" def={p?.seo_description} />
        <div className="flex flex-wrap gap-5 sm:col-span-2"><C name="is_active" label="Visible on website" def={p?.is_active ?? true} /><C name="is_featured" label="Featured" def={p?.is_featured ?? false} /><C name="is_bestseller" label="Bestseller" def={p?.is_bestseller ?? false} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="images">{p ? 'Add photos' : 'Photos'} (JPG, PNG or WebP, up to 2 MB each)</label><input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple className="input" /></div>
        <div className="sm:col-span-2"><button className="btn-green">Save product</button></div>
      </form>

      {p && (<>
        <section className="card mt-6"><h2 className="text-xl">Photos</h2>
          {imgs.length === 0 ? <p className="mt-2 text-sm text-ink/60">No photos yet. Upload above.</p> : (
            <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">{imgs.map((im, n) => (
              <li key={im.id} className="text-center text-xs">
                <div className="relative mx-auto aspect-[17/25] w-full overflow-hidden rounded-xl bg-cream-deep"><Image src={imageUrl(im.path)!} alt="" fill sizes="150px" className="object-cover" /></div>
                <div className="mt-1 flex justify-center gap-2">
                  {n > 0 && <form action={makePrimary}><input type="hidden" name="imageId" value={im.id} /><input type="hidden" name="productId" value={p!.id} /><button className="font-bold underline">Make main</button></form>}
                  <form action={deleteImage}><input type="hidden" name="imageId" value={im.id} /><input type="hidden" name="productId" value={p!.id} /><button className="font-bold text-red-700 underline">Delete</button></form>
                </div>
              </li>))}</ul>)}
          <p className="mt-3 text-xs text-ink/60">To replace a photo, upload the new one, make it main, then delete the old one.</p>
        </section>
        <section className="card mt-6 flex flex-wrap gap-3"><h2 className="w-full text-xl">Archive or delete</h2>
          <form action={setArchived}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="archive" value={p.is_archived ? '0' : '1'} /><button className="btn-ghost">{p.is_archived ? 'Restore product' : 'Archive (hide, keep history)'}</button></form>
          <form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><button className="btn border-2 border-red-700 text-red-700 hover:bg-red-50">Delete permanently</button></form>
          <p className="w-full text-xs text-ink/60">Deleting cannot be undone. Past orders keep their item names and prices.</p>
        </section>
      </>)}
    </div>
  );
}
