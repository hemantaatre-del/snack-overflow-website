import Image from 'next/image';
import { signIn } from '../actions';

export const metadata = { title: 'Admin sign in', robots: { index: false, follow: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form action={signIn} className="card w-full max-w-sm space-y-4">
        <Image src="/logo.png" alt="Snack Overflow" width={72} height={72} className="mx-auto" />
        <h1 className="text-center text-2xl">Admin sign in</h1>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="input" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
        <button className="btn-primary w-full">Sign in</button>
      </form>
    </div>
  );
}
