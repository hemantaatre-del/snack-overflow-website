import { createClient } from '@/lib/supabase/server';
import { Field, Notice } from '@/components/admin/Field';
import { addTestimonial, deleteReview, setReview } from '../../actions-content';

type R = { id: string; author: string; rating: number; body: string; is_approved: boolean; created_at: string; product: { name: string } | null };
export default async function Reviews({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams, db = await createClient();
  const { data } = await db.from('reviews').select('id,author,rating,body,is_approved,created_at,product:products(name)').order('created_at', { ascending: false });
  const rows = (data ?? []) as unknown as R[];
  const List = ({ items, empty }: { items: R[]; empty: string }) => items.length === 0 ? <p className="mt-2 text-sm text-ink/60">{empty}</p> : (
    <ul className="mt-3 space-y-3">{items.map((r) => (
      <li key={r.id} className="card text-sm"><p><span className="text-sun">{'★'.repeat(r.rating)}</span> <strong>{r.author}</strong> on {r.product?.name ?? 'the homepage'}</p><p className="mt-1">{r.body}</p>
        <div className="mt-2 flex gap-4">
          <form action={setReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="approve" value={r.is_approved ? '0' : '1'} /><button className="font-bold text-leaf-dark underline">{r.is_approved ? 'Unpublish' : 'Approve and publish'}</button></form>
          <form action={deleteReview}><input type="hidden" name="id" value={r.id} /><button className="font-bold text-red-700 underline">Delete</button></form></div></li>))}</ul>);
  return (
    <div className="max-w-3xl"><h1 className="text-3xl">Reviews and testimonials</h1><Notice {...sp} />
      <section className="mt-4"><h2 className="text-xl">Waiting for approval ({rows.filter((r) => !r.is_approved).length})</h2><List items={rows.filter((r) => !r.is_approved)} empty="Nothing waiting." /></section>
      <section className="mt-8"><h2 className="text-xl">Published</h2><List items={rows.filter((r) => r.is_approved)} empty="No published reviews yet." /></section>
      <form action={addTestimonial} className="card mt-8 grid gap-3 sm:grid-cols-2"><h2 className="text-xl sm:col-span-2">Add a homepage testimonial</h2>
        <Field name="author" label="Customer name" req /><Field name="rating" label="Rating (1–5)" type="number" def={5} req />
        <div className="sm:col-span-2"><Field name="body" label="What they said (use real feedback only)" area={3} req /></div><div><button className="btn-green">Publish testimonial</button></div></form>
    </div>
  );
}
