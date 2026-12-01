import { cache } from 'react';
import { publicClient } from './supabase/public';
import { DEFAULT_TEXT } from './policies';

export type Settings = {
  announcement: string; whatsapp: string; instagram: string; delivery_charge: number; delivery_radius_km: number;
  pickup_enabled: boolean; hero_title: string; hero_subtitle: string; address: string; low_stock_threshold: number;
  about: string; footer_text: string; delivery_policy: string; privacy_policy: string; terms: string;
};
export const DEFAULTS: Settings = {
  announcement: '', whatsapp: '919403386369', instagram: 'https://instagram.com/snack_overflow21', delivery_charge: 20,
  delivery_radius_km: 5, pickup_enabled: true, hero_title: 'Crunch Into Happiness!',
  hero_subtitle: 'Healthy chips, banana wafers, khakhra and roasted chana, freshly packed in Nashik.',
  address: 'Nashik, Maharashtra, India', low_stock_threshold: 5,
  footer_text: 'Quality, trust, satisfaction.', ...DEFAULT_TEXT,
};
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const { data } = await publicClient().from('settings').select('key,value');
    const out: Record<string, unknown> = { ...DEFAULTS };
    data?.forEach((r) => (out[r.key] = r.value));
    return out as Settings;
  } catch { return DEFAULTS; }
});
