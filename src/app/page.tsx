import Link from 'next/link';
import Image from 'next/image';
import { getCategories, getProducts } from '@/lib/products';
import { getSettings } from '@/lib/settings';
import { imageUrl, inr, primaryImage } from '@/lib/format';
import { publicClient } from '@/lib/supabase/public';
import { waLink } from '@/lib/whatsapp';
import ProductCard from '@/components/ProductCard';
import { InstagramIcon, WhatsAppIcon } from '@/components/Icons';
import type { Product } from '@/lib/types';

export const revalidate = 60;

const WHY = [
  { t: '100% vegetarian', d: 'Every pack carries the veg mark.' },
  { t: 'No artificial colours', d: 'Simple, seasoned snacks you can read the label on.' },
  { t: 'Freshly packed', d: 'Packed in small batches with care.' },
  { t: 'Made in Nashik', d: 'A local brand you can message directly on WhatsApp.' },
];

export default async function Home() {
  const [s, products, categories] = await Promise.all([getSettings(), getProducts(), getCategories()]);
  const db = publicClient();
  const [{ data: offers }, { data: reviews }, { data: banners }] = await Promise.all([
    db.from('offers').select('id,title,description,price,product_ids').order('price'),
    db.from('reviews').select('id,author,rating,body').eq('is_approved', true).order('created_at', { ascending: false }).limit(6),
    db.from('banners').select('id,title,subtitle,image_path,link').order('sort_order'),
  ]);

  const withImg = products.filter((p) => primaryImage(p));
  const wanted = ['beetroot-chips', 'banana-wafers-masala', 'broccoli-chips'];
  const hero: Product[] = [...wanted.map((w) => withImg.find((p) => p.slug === w)).filter(Boolean) as Product[]];
  for (const p of withImg) if (hero.length < 3 && !hero.includes(p)) hero.push(p);

  const best = products.filter((p) => p.is_bestseller);
  const bestList = (best.length ? best : products.filter((p) => p.is_featured)).slice(0, 4);
  const healthy = products.filter((p) => p.category?.slug === 'healthy-chips');
  const pos = ['left-0 top-16 w-[44%]', 'left-[28%] top-0 z-10 w-[48%]', 'right-0 top-20 w-[42%]'];
  const rot = ['-8deg', '0deg', '8deg'];

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-8 md:grid-cols-2 md:pt-14">
        <div>
          <h1 className="text-5xl text-brand sm:text-6xl lg:text-7xl">{s.hero_title}</h1>
          <p className="mt-4 max-w-md text-lg text-ink/75">{s.hero_subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary !px-7 !py-3 text-base">Shop snacks</Link>
            <a href={waLink(s.whatsapp, 'Hi Snack Overflow, I would like to order.')} className="btn-green !px-7 !py-3 text-base"><WhatsAppIcon /> Order on WhatsApp</a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-leaf-dark">
            <li>✓ 100% veg</li><li>✓ No artificial colours</li><li>✓ Freshly packed in Nashik</li>
          </ul>
        </div>
        <div className="relative mx-auto h-[420px] w-full max-w-md sm:h-[500px]">
          <div className="absolute inset-x-2 bottom-0 top-10 rounded-blob bg-sun" aria-hidden />
          {hero.map((p, i) => (
            <Link key={p.id} href={`/product/${p.slug}`} className={`bag-in absolute aspect-[17/25] overflow-hidden rounded-2xl shadow-xl ring-4 ring-cream ${pos[i]}`}
              style={{ '--r': rot[i], '--d': `${i * 0.12}s`, transform: `rotate(${rot[i]})` } as React.CSSProperties}>
              <Image src={primaryImage(p)!} alt={p.name} fill priority sizes="200px" className="object-cover" />
            </Link>
          ))}
        </div>
      </section>

      {banners && banners.length > 0 && (
        <section aria-label="Offers" className="mx-auto grid max-w-6xl gap-3 px-4 pb-4 sm:grid-cols-2">
          {banners.map((b) => {
            const img = imageUrl(b.image_path);
            const inner = (<>
              {img && <Image src={img} alt="" fill sizes="(max-width:640px) 100vw, 50vw" className="object-cover" />}
              <span className={`relative z-10 block p-5 ${img ? 'bg-gradient-to-r from-ink/70 to-transparent text-white' : ''}`}><strong className="block font-display text-2xl">{b.title}</strong><span className="text-sm">{b.subtitle}</span></span></>);
            const cls = `relative block min-h-28 overflow-hidden rounded-3xl ${img ? '' : 'bg-sun-soft'}`;
            return b.link ? <Link key={b.id} href={b.link} className={cls}>{inner}</Link> : <div key={b.id} className={cls}>{inner}</div>;
          })}
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-3xl">Shop by category</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
          {categories.map((c, i) => {
            const img = products.map((p) => (p.category?.slug === c.slug ? primaryImage(p) : null)).find(Boolean);
            const tone = ['bg-sun-soft', 'bg-leaf-soft', 'bg-[#FFE3CF]'][i % 3];
            return (
              <Link key={c.id} href={`/shop?category=${c.slug}`} className={`${tone} group flex flex-col items-center rounded-3xl p-4 text-center transition-transform hover:-translate-y-1`}>
                <span className="relative mb-3 block h-28 w-20 overflow-hidden rounded-xl bg-white/60">
                  {img && <Image src={img} alt="" fill sizes="80px" className="object-cover" />}
                </span>
                <span className="font-display text-lg font-bold leading-tight">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {bestList.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex items-end justify-between"><h2 className="text-3xl">{best.length ? 'Bestsellers' : 'Fresh picks'}</h2><Link href="/shop" className="text-sm font-bold text-brand hover:underline">See everything</Link></div>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{bestList.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {healthy.length > 0 && (
        <section className="bg-leaf-soft py-12">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl text-leaf-dark">Healthy snacking collection</h2>
            <p className="mt-1 max-w-xl text-ink/70">Broccoli, beetroot and millet chips in generous 200 g packs.</p>
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{healthy.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
            <Link href="/shop?category=healthy-chips" className="btn-green mt-6">View all healthy chips</Link>
          </div>
        </section>
      )}

      {offers && offers.length > 0 && (
        <section id="combos" className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-3xl">Combo offers</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((o) => (
              <div key={o.id} className="card flex flex-col"><h3 className="text-xl">{o.title}</h3><p className="mt-1 text-sm text-ink/70">{o.description}</p>
                <p className="mt-2 flex-1 text-xs text-ink/60">Includes: {(o.product_ids as string[]).map((id) => products.find((p) => p.id === id)?.name).filter(Boolean).join(', ')}</p>
                <p className="mt-3 text-2xl font-extrabold text-leaf-dark">{inr(Number(o.price))}</p>
                <a href={waLink(s.whatsapp, `Hi, I want the combo: ${o.title} (${inr(Number(o.price))})`)} className="btn-green mt-3">Order this combo</a></div>
            ))}
          </div>
        </section>
      )}

      <section id="why" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-3xl">Why choose Snack Overflow?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (<div key={w.t} className="rounded-3xl border-2 border-ink/10 p-5"><h3 className="text-xl text-leaf-dark">{w.t}</h3><p className="mt-1 text-sm text-ink/70">{w.d}</p></div>))}
        </div>
      </section>

      {reviews && reviews.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-3xl">What customers say</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (<figure key={r.id} className="card"><p className="text-sun" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}<span className="text-ink/20">{'★'.repeat(5 - r.rating)}</span></p><blockquote className="mt-2 text-sm">{r.body}</blockquote><figcaption className="mt-3 text-sm font-bold">{r.author}</figcaption></figure>))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10">
        <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="block rounded-3xl bg-white p-6 ring-1 ring-ink/5 transition-shadow hover:shadow-lg">
          <div className="flex items-center gap-3"><InstagramIcon className="h-7 w-7 text-brand" /><div><h2 className="text-2xl">Follow @snack_overflow21</h2><p className="text-sm text-ink/70">New flavours, offers and packing-day peeks.</p></div></div>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {withImg.slice(0, 6).map((p) => (<span key={p.id} className="relative aspect-square overflow-hidden rounded-xl"><Image src={primaryImage(p)!} alt="" fill sizes="120px" className="object-cover object-top" /></span>))}
          </div>
        </a>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-4 py-10">
        <div className="rounded-3xl bg-leaf p-8 text-white md:flex md:items-center md:justify-between">
          <div><h2 className="text-3xl">Order on WhatsApp</h2><p className="mt-1 text-white/80">Tell us what you would like and we will confirm availability and delivery. {s.address}.</p></div>
          <a href={waLink(s.whatsapp, 'Hi Snack Overflow, I would like to order.')} className="btn mt-5 bg-white !px-7 !py-3 text-leaf-dark hover:bg-sun md:mt-0"><WhatsAppIcon /> Chat now</a>
        </div>
      </section>
    </>
  );
}
