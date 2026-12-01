'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type CartLine = { id: string; slug: string; name: string; price: number; image: string | null; weight: string | null; stock: number; qty: number };
type Ctx = {
  lines: CartLine[]; count: number; subtotal: number; ready: boolean;
  add: (l: Omit<CartLine, 'qty'>, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
const KEY = 'so-cart-v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch { /* ignore */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ } }, [lines, ready]);

  const add = useCallback<Ctx['add']>((l, qty = 1) => setLines((cur) => {
    const hit = cur.find((x) => x.id === l.id);
    const max = Math.max(1, l.stock);
    if (hit) return cur.map((x) => (x.id === l.id ? { ...x, ...l, qty: Math.min(max, x.qty + qty) } : x));
    return [...cur, { ...l, qty: Math.min(max, qty) }];
  }), []);
  const setQty = useCallback((id: string, qty: number) => setLines((cur) =>
    cur.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(x.stock || 1, qty)) } : x))), []);
  const remove = useCallback((id: string) => setLines((c) => c.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);
  const value = useMemo(() => ({
    lines, ready, add, setQty, remove, clear,
    count: lines.reduce((n, l) => n + l.qty, 0), subtotal: lines.reduce((n, l) => n + l.qty * l.price, 0),
  }), [lines, ready, add, setQty, remove, clear]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}
