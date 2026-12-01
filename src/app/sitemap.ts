import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/products';
import { SITE } from '@/lib/format';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  return [{ url: SITE, changeFrequency: 'weekly' }, { url: `${SITE}/shop`, changeFrequency: 'daily' },
    ...['about', 'delivery-policy', 'privacy-policy', 'terms'].map((k) => ({ url: `${SITE}/info/${k}`, changeFrequency: 'yearly' as const })),
    ...products.map((p) => ({ url: `${SITE}/product/${p.slug}`, changeFrequency: 'weekly' as const }))];
}
