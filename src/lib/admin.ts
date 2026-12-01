import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/** Server-side admin gate for actions. RLS enforces the same rule again in the database. */
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: ok } = await supabase.rpc('is_admin');
  if (!ok) redirect('/admin/login?error=' + encodeURIComponent('This account is not an admin'));
  return supabase;
}
/** Dates are entered in India time (IST). */
export const parseIst = (v: FormDataEntryValue | null) => (v && String(v).length >= 16 ? new Date(String(v).slice(0, 16) + ':00+05:30').toISOString() : null);
export const toIstInput = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 5.5 * 3600e3).toISOString().slice(0, 16) : '');
