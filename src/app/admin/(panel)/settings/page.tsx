import { getSettings } from '@/lib/settings';
import { Check, Field, Notice } from '@/components/admin/Field';
import { saveSettings } from '../../actions-content';

export const dynamic = 'force-dynamic';
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams, s = await getSettings();
  return (
    <div className="max-w-3xl"><h1 className="text-3xl">Site settings</h1><Notice {...sp} />
      <form action={saveSettings} className="mt-4 space-y-6">
        <section className="card grid gap-4 sm:grid-cols-2"><h2 className="text-xl sm:col-span-2">Homepage</h2>
          <div className="sm:col-span-2"><Field name="announcement" label="Announcement bar (leave empty to hide)" def={s.announcement} /></div>
          <Field name="hero_title" label="Hero headline" def={s.hero_title} /><Field name="hero_subtitle" label="Hero text" def={s.hero_subtitle} />
        </section>
        <section className="card grid gap-4 sm:grid-cols-2"><h2 className="text-xl sm:col-span-2">Contact and footer</h2>
          <Field name="whatsapp" label="WhatsApp number" def={s.whatsapp} hint="Country code + number, no + or spaces. Example: 919403386369" />
          <Field name="instagram" label="Instagram link" def={s.instagram} /><Field name="address" label="Business location" def={s.address} /><Field name="footer_text" label="Footer tagline" def={s.footer_text} />
        </section>
        <section className="card grid gap-4 sm:grid-cols-2"><h2 className="text-xl sm:col-span-2">Delivery and stock</h2>
          <Field name="delivery_charge" label="Delivery charge ₹" type="number" def={s.delivery_charge} /><Field name="delivery_radius_km" label="Charge applies beyond (km)" type="number" def={s.delivery_radius_km} />
          <Field name="low_stock_threshold" label="Low-stock warning at (units)" type="number" def={s.low_stock_threshold} />
          <div className="flex items-end"><Check name="pickup_enabled" label="Offer pickup at checkout" def={s.pickup_enabled} /></div>
        </section>
        <section className="card space-y-4"><h2 className="text-xl">Pages</h2><p className="text-xs text-ink/60">Separate paragraphs with a blank line. Review the starter policy text and adjust it for your business.</p>
          <Field name="about" label="About us" area={6} def={s.about} /><Field name="delivery_policy" label="Delivery policy" area={6} def={s.delivery_policy} />
          <Field name="privacy_policy" label="Privacy policy" area={8} def={s.privacy_policy} /><Field name="terms" label="Terms and conditions" area={8} def={s.terms} />
        </section>
        <button className="btn-green">Save settings</button>
      </form>
    </div>
  );
}
