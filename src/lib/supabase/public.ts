import { createClient } from '@supabase/supabase-js';

/** Anonymous, cookie-free client for public storefront reads (lets pages be cached). */
export function publicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
