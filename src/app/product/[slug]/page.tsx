import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProduct, getProducts } from '@/lib/products';
import { getSettings } from '@/lib/settings';
import { discountPct, imageUrl, inr, primaryImage, SITE, sortedImages } from '@/lib/format';
import { publicClient } from '@/lib/supabase/public';
import { waLink } from '@/lib/whatsapp';
import Gallery from '@/components/Gallery';
import AddToCart from '@/components/AddToCart';
import ProductCard from '@/components/ProductCard';
import ReviewForm from '@/components/ReviewForm';
import { WhatsAppIcon } from '@/components/Icons';

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const img = primaryImage(p);
  return {
    title: p.seo_title || p.name, description: p.seo_description || p.description?.slice(0, 155),
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.seo_title || p.name, description: p.seo_description || p.description || undefined, images: img ? [img.startsWith('/') ? `${SITE}${img}` : img] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [p, s, all] = await Promise.all([getProduct(slug), getSettings(), getProducts()]);
  if (!p) notFound();
  const { data: reviews } = await publicClient().from('reviews').select('id,author,rating,body').eq('product_id', p.id).eq('is_approved', true);
  const imgs = sortedImages(p).map((i) => ({ src: imageUrl(i.path)!, alt: i.alt ?? p.name }));
  const off = discountPct(p.mrp, p.price), out = p.stock <= 0, low = p.stock > 0 && p.stock <= s.low_stock_threshold;
  const related = all.filter((x) => x.id !== p.id && x.category?.slug === p.category?.slug).slice(0, 4);
  const avg = reviews?.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  const abs = (u: string) => (u.startsWith('/') ? SITE + u : u);

  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, description: p.description ?? undefined,
    image: imgs.map((i) => abs(i.src)), brand: { '@type': 'Brand', name: 'Snack Overflow' },
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, url: `${SITE}/product/${p.slug}`,
      availability: out ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' },
    ...(reviews?.length ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: reviews.length } } : {}),
  };
  const msg = `Hi Snack Overflow, I want to order:\n${p.name}${p.net_weight ? ` (${p.net_weight})` : ''} at ${inr(p.price)}\n${SITE}/product/${p.slug}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <p className="mb-4 text-sm text-ink/60"><Link href="/shop" className="hover:underline">Shop</Link>{p.category && <> / <Link href={`/shop?category=${p.category.slug}`} className="hover:underline">{p.category.name}</Link></>}</p>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="mx-auto w-full max-w-md"><Gallery images={imgs} name={p.name} /></div>
        <div>
          <h1 className="text-4xl">{p.name}</h1>
          <p className="mt-1 text-ink/60">{[p.flavour, p.net_weight].filter(Boolean).join(' · ')}</p>
          <p className="mt-4 flex items-baseline gap-3"><span className="text-3xl font-extrabold text-leaf-dark">{inr(p.price)}</span>
            {off > 0 && <><span className="text-lg text-ink/50 line-through">{inr(p.mrp)}</span><span className="rounded-full bg-sun px-2 py-0.5 text-sm font-bold">{off}% off</span></>}</p>
          <p className={`mt-2 text-sm font-bold ${out ? 'text-red-700' : 'text-leaf-dark'}`}>{out ? 'Out of stock' : low ? `Only ${p.stock} left` : 'In stock'}</p>
          {p.description && <p className="mt-4 max-w-prose text-ink/80">{p.description}</p>}
          <div className="mt-6 max-w-md space-y-3">
            <AddToCart full item={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: primaryImage(p), weight: p.net_weight, stock: p.stock }} />
            <a href={waLink(s.whatsapp, msg)} target="_blank" rel="noopener noreferrer" className="btn-green w-full"><WhatsAppIcon /> Buy on WhatsApp</a>
          </div>
          <dl className="mt-8 space-y-4 text-sm">
            {p.ingredients && <div><dt className="font-bold">Ingredients</dt><dd className="text-ink/80">{p.ingredients}</dd></div>}
            {p.best_before && <div><dt className="font-bold">Best before</dt><dd className="text-ink/80">{p.best_before}</dd></div>}
            {p.storage_info && <div><dt className="font-bold">Storage</dt><dd className="text-ink/80">{p.storage_info}</dd></div>}
            {p.nutrition?.rows?.length ? (
              <div><dt className="font-bold">Nutrition{p.nutrition.basis ? ` (${p.nutrition.basis})` : ''}</dt>
                <dd><table className="mt-1 w-full max-w-xs text-left"><tbody>{p.nutrition.rows.map((r) => <tr key={r.label} className="border-b border-ink/10"><th className="py-1 font-normal">{r.label}</th><td className="py-1 text-right">{r.value}</td></tr>)}</tbody></table></dd></div>
            ) : null}
          </dl>
        </div>
      </div>
      <section className="mt-14"><h2 className="text-2xl">Customer reviews</h2>
        {reviews?.length ? <div className="mt-4 grid gap-4 md:grid-cols-3">{reviews.map((r) => <figure key={r.id} className="card"><p className="text-sun" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}</p><blockquote className="mt-1 text-sm">{r.body}</blockquote><figcaption className="mt-2 text-sm font-bold">{r.author}</figcaption></figure>)}</div>
          : <p className="mt-2 text-ink/60">No reviews yet.</p>}
        <ReviewForm productId={p.id} />
      </section>
      {related.length > 0 && <section className="mt-14"><h2 className="text-2xl">You may also like</h2><div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div></section>}
    </div>
  );
}
