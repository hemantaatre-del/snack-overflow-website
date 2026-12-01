const supa = process.env.NEXT_PUBLIC_SUPABASE_URL;
const host = supa ? new URL(supa).hostname : '*.supabase.co';
/** @type {import('next').NextConfig} */
export default {
  images: { remotePatterns: [{ protocol: 'https', hostname: host }], formats: ['image/avif', 'image/webp'] },
  experimental: { serverActions: { bodySizeLimit: '8mb' } },
  poweredByHeader: false,
};
