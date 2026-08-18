import type { FAQ, Testimonial } from '@/types/database';
import { isDemoMode, isSupabaseConfigured } from '@/lib/supabase/env';
import { demoSiteSettings } from '@/lib/demo/data';
import { createClient } from '@/lib/supabase/server';

export async function getSiteSettings(): Promise<Record<string, Record<string, unknown>>> {
  if (!isSupabaseConfigured()) {
    return isDemoMode() ? demoSiteSettings : {};
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('site_settings').select('key, value');
    if (error || !data) return {};
    return Object.fromEntries(
      data.map((row) => [row.key as string, (row.value || {}) as Record<string, unknown>])
    );
  } catch (error) {
    console.error('[almudyaf] Failed to load site settings', error);
    return {};
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return [];
    return data as Testimonial[];
  } catch (error) {
    console.error('[almudyaf] Failed to load testimonials', error);
    return [];
  }
}

export async function getFaqs(): Promise<FAQ[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('faqs').select('*').eq('is_active', true);
    if (error || !data) return [];
    return data as FAQ[];
  } catch (error) {
    console.error('[almudyaf] Failed to load FAQs', error);
    return [];
  }
}
