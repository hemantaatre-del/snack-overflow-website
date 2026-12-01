import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSettings, type Settings } from '@/lib/settings';

export const revalidate = 60;
const PAGES: Record<string, { title: string; key: keyof Settings }> = {
  about: { title: 'About us', key: 'about' }, 'delivery-policy': { title: 'Delivery policy', key: 'delivery_policy' },
  'privacy-policy': { title: 'Privacy policy', key: 'privacy_policy' }, terms: { title: 'Terms and conditions', key: 'terms' },
};
type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pg = PAGES[(await params).page];
  return pg ? { title: pg.title } : {};
}
export default async function Info({ params }: Props) {
  const pg = PAGES[(await params).page];
  if (!pg) notFound();
  const text = String((await getSettings())[pg.key] ?? '');
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-4xl">{pg.title}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-ink/85">{text.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}</div>
    </article>
  );
}
