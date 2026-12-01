import { inr } from './format';

export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export type OrderMsg = {
  reference: string; saved: boolean; name: string; phone: string; fulfilment: 'delivery' | 'pickup';
  address?: string; pincode?: string; notes?: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number; discount?: number; coupon?: string; deliveryCharge: number; deliveryRadiusKm: number;
};

/** One builder used by the server (saved orders) and the client (offline fallback). */
export function buildOrderMessage(o: OrderMsg) {
  const lines = o.items.map((i, n) => `${n + 1}. ${i.name} × ${i.qty} @ ${inr(i.price)} = ${inr(i.price * i.qty)}`);
  const delivery = o.fulfilment === 'pickup'
    ? 'Pickup (no delivery charge)'
    : `To be confirmed (${inr(o.deliveryCharge)} if beyond ${o.deliveryRadiusKm} km)`;
  const net = o.subtotal - (o.discount ?? 0);
  const total = o.fulfilment === 'pickup' ? inr(net) : `${inr(net)} + delivery, if applicable`;
  return [
    `*Order request ${o.reference}*`,
    o.saved ? '' : '(Not saved on website, please confirm manually)',
    `Name: ${o.name}`, `Phone: ${o.phone}`,
    o.fulfilment === 'pickup' ? 'Pickup from Nashik' : `Address: ${o.address ?? ''}, PIN ${o.pincode ?? ''}`,
    '', '*Items*', ...lines, '',
    `Subtotal: ${inr(o.subtotal)}`, ...(o.discount ? [`Discount (${o.coupon}): -${inr(o.discount)}`] : []), `Delivery: ${delivery}`, `*Grand total: ${total}*`,
    o.notes ? `\nNotes: ${o.notes}` : '',
    '\nThis is an order request. It is confirmed once Snack Overflow replies.',
  ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
}
