'use client';
import Link from 'next/link';
import { CartIcon } from './Icons';
import { useCart } from '@/lib/cart';

export default function CartLink() {
  const { count, ready } = useCart();
  return (
    <Link href="/cart" className="btn-primary relative !px-3" aria-label={`Cart, ${ready ? count : 0} items`}>
      <CartIcon />
      {ready && count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-xs text-white">{count}</span>}
    </Link>
  );
}
