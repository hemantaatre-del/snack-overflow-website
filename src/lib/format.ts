import type { Product } from './types';

export const inr = (n: number) => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
export const discountPct = (mrp: number, price: number) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

/** Bundled images start with "/"; everything else is a path in the product-images Storage bucket. */
export function imageUrl(path: string | null | undefined) {
  if (!path) return null;
  if (path.startsWith('/') || path.startsWith('http')) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${path}`;
}
export const sortedImages = (p: Pick<Product, 'images'>) => [...(p.images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
export const primaryImage = (p: Pick<Product, 'images'>) => imageUrl(sortedImages(p)[0]?.path);
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
