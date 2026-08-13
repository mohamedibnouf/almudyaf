import { appConfig } from '@/lib/config/app-config';
import {
  mockEventCategories,
  mockFaqs,
  mockInvitationTemplates,
  mockInvitations,
  mockSiteSettings,
  mockTestimonials,
} from '@/lib/mock';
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
  if (appConfig.isDemoMode) {
    return mockSiteSettings;
  }

  const supabase = await createClient();
  const { data } = await supabase.from('site_settings').select('*');
  const settings: Record<string, Record<string, unknown>> = {};
  data?.forEach((s: SiteSetting) => {
    settings[s.key] = s.value;
  });
  return settings;
}

export async function getEventCategories(): Promise<EventCategory[]> {
  if (appConfig.isDemoMode) {
    return mockEventCategories
      .filter((category) => category.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('event_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getFeaturedTemplates(): Promise<InvitationTemplate[]> {
  if (appConfig.isDemoMode) {
    return mockInvitationTemplates
      .filter((template) => template.is_active && template.is_featured)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      .slice(0, 6);
  }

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
  if (appConfig.isDemoMode) {
    return mockInvitationTemplates
      .filter((template) => template.is_active)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('invitation_templates')
    .select('*, event_categories(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  return (data as InvitationTemplate[]) || [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (appConfig.isDemoMode) {
    return mockTestimonials
      .filter((item) => item.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getFaqs(): Promise<FAQ[]> {
  if (appConfig.isDemoMode) {
    return mockFaqs
      .filter((item) => item.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('faqs')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getPublishedInvitation(slug: string): Promise<Invitation | null> {
  if (appConfig.isDemoMode) {
    return mockInvitations.find((invitation) => invitation.slug === slug && invitation.status === 'published') || null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('invitations')
    .select('*, event_categories(*), invitation_templates(*)')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();
  return data as Invitation | null;
}
