import Link from 'next/link';
import Image from 'next/image';
import { WhatsAppIcon } from './Icons';
import CartLink from './CartLink';
import { waLink } from '@/lib/whatsapp';

export default function Header({ whatsapp }: { whatsapp: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-white focus:p-2">Skip to content</a>
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2">
        <Link href="/" aria-label="Snack Overflow home" className="flex items-center">
          <Image src="/logo.png" alt="Snack Overflow" width={56} height={56} priority className="h-14 w-14" />
        </Link>
        <nav className="ml-2 flex items-center gap-5 text-sm font-bold" aria-label="Main">
          <Link href="/shop" className="hover:text-brand">Shop</Link>
          <Link href="/#why" className="hidden hover:text-brand sm:inline">Why us</Link>
          <Link href="/#contact" className="hidden hover:text-brand sm:inline">Contact</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a href={waLink(whatsapp, 'Hi Snack Overflow, I would like to order.')} className="btn-green !px-3" aria-label="Chat on WhatsApp"><WhatsAppIcon /></a>
          <CartLink />
        </div>
      </div>
    </header>
  );
}
