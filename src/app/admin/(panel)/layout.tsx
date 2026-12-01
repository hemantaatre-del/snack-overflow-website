import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '../actions';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: ok } = await supabase.rpc('is_admin');
  if (!ok) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl">No admin access</h1>
        <p className="mt-2 text-sm text-ink/70">{user.email} is signed in but has not been added as an admin. See the admin setup steps in the README.</p>
        <form action={signOut}><button className="btn-ghost mt-4">Sign out</button></form>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-white/40">
      <header className="border-b border-ink/10 bg-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <strong className="font-display text-lg">Snack Overflow admin</strong>
          <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold" aria-label="Admin">
            <Link href="/admin" className="hover:text-brand">Dashboard</Link>
            <Link href="/admin/products" className="hover:text-brand">Products</Link>
            <Link href="/admin/orders" className="hover:text-brand">Orders</Link>
            <Link href="/admin/categories" className="hover:text-brand">Categories</Link>
            <Link href="/admin/offers" className="hover:text-brand">Combos</Link>
            <Link href="/admin/coupons" className="hover:text-brand">Coupons</Link>
            <Link href="/admin/banners" className="hover:text-brand">Banners</Link>
            <Link href="/admin/reviews" className="hover:text-brand">Reviews</Link>
            <Link href="/admin/settings" className="hover:text-brand">Settings</Link>
            <Link href="/" className="text-ink/60 hover:text-brand" target="_blank">View site</Link>
          </nav>
          <form action={signOut} className="ml-auto"><button className="text-sm font-bold underline">Sign out</button></form>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6">{children}</div>
    </div>
  );
}
