'use client';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import type { CartLine } from '@/lib/cart';

type Item = Omit<CartLine, 'qty'>;

export default function AddToCart({ item, full = false }: { item: Item; full?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const out = item.stock <= 0;
  const go = () => { add(item, qty); setDone(true); setTimeout(() => setDone(false), 1800); };

  if (out) return <button className="btn-ghost w-full" disabled>Out of stock</button>;
  return (
    <div className={full ? 'flex flex-wrap items-center gap-3' : ''}>
      {full && (
        <div className="flex items-center rounded-full border-2 border-ink/15 bg-white" role="group" aria-label="Quantity">
          <button type="button" className="h-10 w-10 text-lg font-bold" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <span className="w-8 text-center font-bold" aria-live="polite">{qty}</span>
          <button type="button" className="h-10 w-10 text-lg font-bold" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(item.stock, q + 1))}>+</button>
        </div>
      )}
      <button type="button" onClick={go} className={`btn-primary ${full ? 'flex-1' : 'w-full'}`}>{done ? 'Added to cart' : 'Add to cart'}</button>
    </div>
  );
}
