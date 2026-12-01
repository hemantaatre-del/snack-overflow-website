import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import CartView from '@/components/CartView';

export const metadata: Metadata = { title: 'Your cart', robots: { index: false } };
export default async function CartPage() {
  const s = await getSettings();
  return <CartView whatsapp={s.whatsapp} deliveryCharge={s.delivery_charge} radiusKm={s.delivery_radius_km} pickupEnabled={s.pickup_enabled} />;
}
