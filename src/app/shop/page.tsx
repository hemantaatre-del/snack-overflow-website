import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategories, getProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Shop all snacks', description: 'Healthy chips, banana wafers, khakhra, roasted chana and more from Snack Overflow.' };

type SP = { q?: string; category?: string; sort?: string; max?: string };

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [all, cats] = await Promise.all([getProducts(), getCategories()]);
  const q = (sp.q ?? '').trim().toLowerCase();
  const max = Number(sp.max) || Infinity;
  let list = all.filter((p) =>
    (!sp.category || p.category?.slug === sp.category) && p.price <= max &&
    (!q || [p.name, p.flavour, p.category?.name].some((v) => v?.toLowerCase().includes(q))));
  if (sp.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  else if (sp.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  else if (sp.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-4xl">Shop snacks</h1>
      <nav aria-label="Categories" className="mt-4 flex flex-wrap gap-2">
        <Link href="/shop" className={`rounded-full px-4 py-1.5 text-sm font-bold ${!sp.category ? 'bg-brand text-white' : 'bg-white ring-1 ring-ink/10'}`}>All</Link>
        {cats.map((c) => (
          <Link key={c.id} href={`/shop?category=${c.slug}`} className={`rounded-full px-4 py-1.5 text-sm font-bold ${sp.category === c.slug ? 'bg-brand text-white' : 'bg-white ring-1 ring-ink/10'}`}>{c.name}</Link>
        ))}
      </nav>
      <form className="card mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]" role="search">
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        <div><label className="label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={sp.q} placeholder="Try “banana” or “khakhra”" className="input" /></div>
        <div><label className="label" htmlFor="max">Max price</label>
          <select id="max" name="max" defaultValue={sp.max ?? ''} className="input"><option value="">Any</option><option value="50">Up to ₹50</option><option value="100">Up to ₹100</option><option value="170">Up to ₹170</option></select></div>
        <div><label className="label" htmlFor="sort">Sort by</label>
          <select id="sort" name="sort" defaultValue={sp.sort ?? ''} className="input"><option value="">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name</option></select></div>
        <div className="flex items-end"><button className="btn-primary w-full">Apply</button></div>
      </form>
      {list.length === 0 ? (
        <p className="mt-10 text-center text-ink/70">No snacks match that. <Link href="/shop" className="font-bold text-brand underline">Clear filters</Link></p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
