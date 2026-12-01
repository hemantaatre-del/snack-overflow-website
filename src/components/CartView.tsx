'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import { inr } from '@/lib/format';
import { buildOrderMessage, waLink } from '@/lib/whatsapp';
import { WhatsAppIcon } from './Icons';

type Props = { whatsapp: string; deliveryCharge: number; radiusKm: number; pickupEnabled: boolean };

export default function CartView({ whatsapp, deliveryCharge, radiusKm, pickupEnabled }: Props) {
  const { lines, subtotal, setQty, remove, clear, ready } = useCart();
  const [f, setF] = useState({ name: '', phone: '', address: '', pincode: '', notes: '', website: '' });
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [done, setDone] = useState<{ reference: string; url: string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function applyCode() {
    setCouponMsg('');
    const r = await fetch('/api/coupons', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, subtotal }) });
    const d = await r.json();
    if (r.ok) { setApplied(d); setCouponMsg(''); } else { setApplied(null); setCouponMsg(d.error ?? 'Could not apply coupon'); }
  }
  const discount = applied ? Math.min(applied.discount, subtotal) : 0;
  const net = subtotal - discount;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, coupon: applied?.code, fulfilment: mode, items: lines.map((l) => ({ id: l.id, qty: l.qty })) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Something went wrong'); return; }
      clear(); setDone({ reference: data.reference, url: data.whatsappUrl });
      window.location.href = data.whatsappUrl;
    } catch { setError('Network problem. Please try again.'); } finally { setBusy(false); }
  }
  const fallback = waLink(whatsapp, buildOrderMessage({
    reference: 'NOT-SAVED', saved: false, name: f.name, phone: f.phone, fulfilment: mode, address: f.address, pincode: f.pincode, notes: f.notes,
    items: lines.map((l) => ({ name: l.name, qty: l.qty, price: l.price })), subtotal, discount, coupon: applied?.code, deliveryCharge, deliveryRadiusKm: radiusKm,
  }));

  if (done) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-4xl text-leaf-dark">Order request sent</h1>
      <p className="mt-3">Your reference is <strong>{done.reference}</strong>. WhatsApp should open with your order. Your order is confirmed only after we reply to you there.</p>
      <a href={done.url} className="btn-green mt-6"><WhatsAppIcon /> Open WhatsApp again</a>
      <p className="mt-4"><Link href="/shop" className="font-bold text-brand underline">Keep shopping</Link></p>
    </div>
  );
  if (!ready) return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-ink/60">Loading your cart…</div>;
  if (!lines.length) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center"><h1 className="text-4xl">Your cart is empty</h1><p className="mt-2 text-ink/70">Add a few snacks to get started.</p><Link href="/shop" className="btn-primary mt-6">Browse snacks</Link></div>
  );

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[1.2fr_1fr]">
      <section aria-labelledby="cart-h">
        <h1 id="cart-h" className="text-4xl">Your cart</h1>
        <ul className="mt-4 space-y-3">
          {lines.map((l) => (
            <li key={l.id} className="card flex gap-3">
              <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-deep">{l.image && <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />}</div>
              <div className="flex flex-1 flex-col">
                <Link href={`/product/${l.slug}`} className="font-bold hover:text-brand">{l.name}</Link>
                <span className="text-xs text-ink/60">{l.weight} · {inr(l.price)} each</span>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="flex items-center rounded-full border border-ink/15" role="group" aria-label={`Quantity of ${l.name}`}>
                    <button type="button" className="h-8 w-8 font-bold" aria-label="Decrease" onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                    <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                    <button type="button" className="h-8 w-8 font-bold" aria-label="Increase" onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                  </div>
                  <span className="font-extrabold">{inr(l.price * l.qty)}</span>
                  <button type="button" onClick={() => remove(l.id)} className="text-xs font-bold text-red-700 underline">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={submit} className="card h-fit space-y-3">
        <h2 className="text-2xl">Your details</h2>
        <div className="hidden" aria-hidden><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
        <div><label className="label" htmlFor="name">Full name</label><input id="name" required autoComplete="name" className="input" value={f.name} onChange={set('name')} /></div>
        <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit number" className="input" value={f.phone} onChange={set('phone')} /></div>
        <fieldset><legend className="label">How would you like to receive it?</legend>
          <div className="flex gap-2">
            <label className={`flex-1 cursor-pointer rounded-xl border-2 px-3 py-2 text-center text-sm font-bold ${mode === 'delivery' ? 'border-leaf bg-leaf-soft' : 'border-ink/15'}`}><input type="radio" className="sr-only" checked={mode === 'delivery'} onChange={() => setMode('delivery')} />Delivery</label>
            {pickupEnabled && <label className={`flex-1 cursor-pointer rounded-xl border-2 px-3 py-2 text-center text-sm font-bold ${mode === 'pickup' ? 'border-leaf bg-leaf-soft' : 'border-ink/15'}`}><input type="radio" className="sr-only" checked={mode === 'pickup'} onChange={() => setMode('pickup')} />Pickup</label>}
          </div>
        </fieldset>
        {mode === 'delivery' && (<>
          <div><label className="label" htmlFor="addr">Delivery address</label><textarea id="addr" required rows={3} autoComplete="street-address" className="input" value={f.address} onChange={set('address')} /></div>
          <div><label className="label" htmlFor="pin">PIN code</label><input id="pin" required inputMode="numeric" maxLength={6} autoComplete="postal-code" className="input" value={f.pincode} onChange={set('pincode')} /></div>
        </>)}
        <div><label className="label" htmlFor="notes">Order notes (optional)</label><textarea id="notes" rows={2} className="input" value={f.notes} onChange={set('notes')} /></div>

        <div><label className="label" htmlFor="coupon">Coupon code</label>
          <div className="flex gap-2"><input id="coupon" className="input uppercase" value={code} onChange={(e) => { setCode(e.target.value); setApplied(null); }} /><button type="button" className="btn-ghost" onClick={applyCode} disabled={!code.trim()}>Apply</button></div>
          {couponMsg && <p role="alert" className="mt-1 text-xs text-red-700">{couponMsg}</p>}
          {applied && <p role="status" className="mt-1 text-xs font-bold text-leaf-dark">{applied.code} applied: you save {inr(discount)}</p>}</div>
        <dl className="space-y-1 border-t border-ink/10 pt-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-leaf-dark"><dt>Discount ({applied?.code})</dt><dd>−{inr(discount)}</dd></div>}
          <div className="flex justify-between"><dt>Delivery</dt><dd className="text-right">{mode === 'pickup' ? 'Free (pickup)' : `To be confirmed`}</dd></div>
          <div className="flex justify-between text-base font-extrabold"><dt>Total</dt><dd>{inr(net)}{mode === 'delivery' && ' + delivery'}</dd></div>
        </dl>
        {mode === 'delivery' && <p className="text-xs text-ink/60">{inr(deliveryCharge)} delivery applies beyond {radiusKm} km. We will confirm the exact charge on WhatsApp.</p>}
        {error && (<div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}{' '}<a href={fallback} className="font-bold underline">Send on WhatsApp anyway</a></div>)}
        <button className="btn-green w-full !py-3 text-base" disabled={busy}><WhatsAppIcon /> {busy ? 'Sending…' : 'Place order on WhatsApp'}</button>
        <p className="text-center text-xs text-ink/60">This sends an order request. It is confirmed once we reply.</p>
      </form>
    </div>
  );
}
