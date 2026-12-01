import Link from 'next/link';
import type { Settings } from '@/lib/settings';
import { waLink } from '@/lib/whatsapp';

export default function Footer({ s }: { s: Settings }) {
  const phone = `+${s.whatsapp.slice(0, 2)} ${s.whatsapp.slice(2)}`;
  return (
    <footer className="mt-20 bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-extrabold">Snack Overflow</p>
          <p className="mt-2 max-w-xs text-sm text-cream/70">{s.footer_text} {s.address}.</p>
        </div>
        <div className="text-sm">
          <p className="font-bold">Shop</p>
          <ul className="mt-2 space-y-1 text-cream/70">
            <li><Link href="/shop" className="hover:text-sun">All products</Link></li>
            <li><Link href="/shop?category=healthy-chips" className="hover:text-sun">Healthy chips</Link></li>
            <li><Link href="/shop?category=banana-wafers" className="hover:text-sun">Banana wafers</Link></li>
            <li><Link href="/cart" className="hover:text-sun">Cart</Link></li>
          </ul>
          <p className="mt-4 font-bold">Info</p>
          <ul className="mt-2 space-y-1 text-cream/70">
            <li><Link href="/info/about" className="hover:text-sun">About us</Link></li>
            <li><Link href="/info/delivery-policy" className="hover:text-sun">Delivery policy</Link></li>
            <li><Link href="/info/privacy-policy" className="hover:text-sun">Privacy policy</Link></li>
            <li><Link href="/info/terms" className="hover:text-sun">Terms</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-bold">Get in touch</p>
          <ul className="mt-2 space-y-1 text-cream/70">
            <li><a href={waLink(s.whatsapp, 'Hi Snack Overflow!')} className="hover:text-sun">WhatsApp {phone}</a></li>
            <li><a href={s.instagram} className="hover:text-sun" target="_blank" rel="noopener noreferrer">Instagram @snack_overflow21</a></li>
            <li>{s.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10 px-4 py-4 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} Snack Overflow. Delivery charges are confirmed on WhatsApp.
      </div>
    </footer>
  );
}
