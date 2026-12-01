import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/types';
import { discountPct, inr, primaryImage } from '@/lib/format';
import AddToCart from './AddToCart';

export default function ProductCard({ p }: { p: Product }) {
  const img = primaryImage(p), off = discountPct(p.mrp, p.price), out = p.stock <= 0;
  return (
    <article className="group flex flex-col rounded-[1.75rem] bg-white p-3 shadow-sm ring-1 ring-ink/5">
      <Link href={`/product/${p.slug}`} className="relative block aspect-[17/25] overflow-hidden rounded-[1.25rem] bg-cream-deep">
        {img ? (
          <Image src={img} alt={p.name} fill sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 grid place-items-center p-4 text-center text-sm font-semibold text-ink/50">Photo coming soon</span>
        )}
        {off > 0 && <span className="absolute left-2 top-2 rounded-full bg-sun px-2 py-0.5 text-xs font-bold">{off}% off</span>}
        {out && <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-bold text-white">Out of stock</span>}
      </Link>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="text-base leading-snug"><Link href={`/product/${p.slug}`} className="hover:text-brand">{p.name}</Link></h3>
        <p className="text-xs text-ink/60">{p.net_weight ?? '\u00A0'}</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-leaf-dark">{inr(p.price)}</span>
          {off > 0 && <span className="text-sm text-ink/50 line-through">{inr(p.mrp)}</span>}
        </p>
        <div className="mt-3">
          <AddToCart item={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: img, weight: p.net_weight, stock: p.stock }} />
        </div>
      </div>
    </article>
  );
}
