export type ProductImage = { path: string; alt: string | null; sort_order: number };
export type Product = {
  id: string; sku: string; slug: string; name: string; flavour: string | null;
  description: string | null; ingredients: string | null;
  nutrition: { basis?: string; rows: { label: string; value: string }[] } | null;
  net_weight: string | null; mrp: number; price: number; stock: number;
  best_before: string | null; storage_info: string | null;
  is_active: boolean; is_archived: boolean; is_featured: boolean; is_bestseller: boolean;
  seo_title: string | null; seo_description: string | null;
  category: { slug: string; name: string } | null;
  images: ProductImage[];
};
export const PRODUCT_SELECT = '*, category:categories(slug,name), images:product_images(path,alt,sort_order)';
export const ORDER_STATUSES = ['New', 'Confirmed', 'Preparing', 'Dispatched', 'Delivered', 'Cancelled'] as const;
