import { createClient } from '@/lib/supabase/server';
import type {
  EventCategory,
  FAQ,
  Invitation,
  InvitationTemplate,
  SiteSetting,
  Testimonial,
} from '@/types/database';

export async function getSiteSettings(): Promise<Record<string, Record<string, unknown>>> {
  const supabase = await createClient();
  const { data } = await supabase.from('site_settings').select('*');
  const settings: Record<string, Record<string, unknown>> = {};
  data?.forEach((s: SiteSetting) => {
    settings[s.key] = s.value;
  });
  return settings;
}

export async function getEventCategories(): Promise<EventCategory[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('event_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getFeaturedTemplates(): Promise<InvitationTemplate[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('invitation_templates')
    .select('*, event_categories(*)')
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(6);
  return (data as InvitationTemplate[]) || [];
}

export async function getAllTemplates(): Promise<InvitationTemplate[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('invitation_templates')
    .select('*, event_categories(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  return (data as InvitationTemplate[]) || [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getFaqs(): Promise<FAQ[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('faqs')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getPublishedInvitation(slug: string): Promise<Invitation | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('invitations')
    .select('*, event_categories(*), invitation_templates(*)')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();
  return data as Invitation | null;
}
