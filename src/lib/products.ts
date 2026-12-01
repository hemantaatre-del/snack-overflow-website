import { publicClient } from './supabase/public';
import { PRODUCT_SELECT, type Product } from './types';

const live = () => publicClient().from('products').select(PRODUCT_SELECT).eq('is_active', true).eq('is_archived', false);

export async function getProducts(): Promise<Product[]> {
  const { data } = await live().order('created_at', { ascending: true });
  return (data ?? []) as unknown as Product[];
}
export async function getProduct(slug: string): Promise<Product | null> {
  const { data } = await live().eq('slug', slug).maybeSingle();
  return (data as unknown as Product) ?? null;
}
export async function getCategories() {
  const { data } = await publicClient().from('categories').select('id,slug,name,description').eq('is_active', true).order('sort_order');
  return data ?? [];
}
