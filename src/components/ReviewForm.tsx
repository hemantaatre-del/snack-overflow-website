'use client';
import { useState } from 'react';

export default function ReviewForm({ productId }: { productId: string }) {
  const [f, setF] = useState({ author: '', body: '', website: '' });
  const [rating, setRating] = useState(5);
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setState('busy'); setError('');
    const r = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, rating, productId }) });
    if (r.ok) setState('done'); else { setError((await r.json()).error ?? 'Something went wrong'); setState('idle'); }
  }
  if (state === 'done') return <p role="status" className="mt-6 rounded-xl bg-leaf-soft p-3 text-sm">Thanks! Your review will appear once we approve it.</p>;
  return (
    <form onSubmit={submit} className="card mt-6 max-w-lg space-y-3">
      <h3 className="text-lg">Write a review</h3>
      <div className="hidden" aria-hidden><input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></div>
      <div><label className="label" htmlFor="rv-name">Your name</label><input id="rv-name" required className="input" value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} /></div>
      <div><label className="label" htmlFor="rv-rating">Rating</label><select id="rv-rating" className="input" value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</select></div>
      <div><label className="label" htmlFor="rv-body">Your review</label><textarea id="rv-body" required rows={3} className="input" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn-primary" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Submit review'}</button>
    </form>
  );
}
