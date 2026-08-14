import { appConfig } from '@/lib/config/app-config';
import {
  mockEventCategories,
  mockFaqs,
  mockProductCategories,
  mockProducts,
  mockSiteSettings,
  mockTestimonials,
} from '@/lib/mock';
import { createClient } from '@/lib/supabase/server';
import type { EventCategory, FAQ, Product, ProductCategory, SiteSetting, Testimonial } from '@/types/database';

export async function getSiteSettings(): Promise<Record<string, Record<string, unknown>>> {
  if (appConfig.isDemoMode) return mockSiteSettings;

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
    return mockEventCategories.filter((item) => item.is_active).sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('event_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data || [];
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  if (appConfig.isDemoMode) {
    return mockProductCategories.filter((item) => item.is_active).sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('product_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return (data as ProductCategory[]) || [];
}

export async function getFeaturedProducts(): Promise<Product[]> {
  if (appConfig.isDemoMode) {
    return mockProducts.filter((item) => item.is_active && item.is_featured);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, product_categories(*), event_categories(*)')
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(8);
  return (data as Product[]) || [];
}

export async function getPopularProducts(): Promise<Product[]> {
  if (appConfig.isDemoMode) {
    return mockProducts.filter((item) => item.is_active && item.is_popular).slice(0, 8);
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, product_categories(*), event_categories(*)')
    .eq('is_active', true)
    .eq('is_popular', true)
    .limit(8);
  return (data as Product[]) || [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (appConfig.isDemoMode) {
    return mockTestimonials.filter((item) => item.is_active).sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createClient();
  const { data } = await supabase.from('testimonials').select('*').eq('is_active', true).order('sort_order');
  return data || [];
}

export async function getFaqs(): Promise<FAQ[]> {
  if (appConfig.isDemoMode) {
    return mockFaqs.filter((item) => item.is_active).sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = await createClient();
  const { data } = await supabase.from('faqs').select('*').eq('is_active', true).order('sort_order');
  return data || [];
}
