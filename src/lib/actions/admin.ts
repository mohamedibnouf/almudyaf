'use server';

import { demoWriteResult, type ActionResult } from '@/lib/config/demo';
import { createClient } from '@/lib/supabase/server';
import { isAdmin } from '@/lib/auth/session';
import {
  categorySchema,
  templateSchema,
  testimonialSchema,
  faqSchema,
} from '@/lib/validations/schemas';
import { revalidatePath } from 'next/cache';

async function assertAdmin() {
  if (!(await isAdmin())) return false;
  return true;
}

export async function adminUpsertCategory(formData: FormData, id?: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const parsed = categorySchema.safeParse({
    name_ar: formData.get('name_ar'),
    name_en: formData.get('name_en'),
    slug: formData.get('slug'),
    description_ar: formData.get('description_ar') || undefined,
    description_en: formData.get('description_en') || undefined,
    icon: formData.get('icon') || undefined,
    image_url: formData.get('image_url') || undefined,
    is_active: formData.get('is_active') === 'true',
    sort_order: Number(formData.get('sort_order') || 0),
  });
  if (!parsed.success) return { error: 'validation' };
  const supabase = await createClient();
  const query = id
    ? supabase.from('event_categories').update(parsed.data).eq('id', id)
    : supabase.from('event_categories').insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  return { success: true };
}

export async function adminDeleteCategory(id: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('event_categories').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  return { success: true };
}

export async function adminUpsertTemplate(formData: FormData, id?: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const parsed = templateSchema.safeParse({
    name_ar: formData.get('name_ar'),
    name_en: formData.get('name_en'),
    slug: formData.get('slug'),
    category_id: formData.get('category_id') || null,
    preview_image: formData.get('preview_image') || undefined,
    is_featured: formData.get('is_featured') === 'true',
    is_active: formData.get('is_active') === 'true',
  });
  if (!parsed.success) return { error: 'validation' };
  const supabase = await createClient();
  const query = id
    ? supabase.from('invitation_templates').update(parsed.data).eq('id', id)
    : supabase.from('invitation_templates').insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath('/admin/templates');
  return { success: true };
}

export async function adminDeleteTemplate(id: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('invitation_templates').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/templates');
  return { success: true };
}

export async function adminUpsertTestimonial(formData: FormData, id?: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const parsed = testimonialSchema.safeParse({
    name: formData.get('name'),
    role: formData.get('role') || undefined,
    content_ar: formData.get('content_ar'),
    content_en: formData.get('content_en'),
    rating: Number(formData.get('rating') || 5),
    is_active: formData.get('is_active') === 'true',
    is_featured: formData.get('is_featured') === 'true',
    sort_order: Number(formData.get('sort_order') || 0),
  });
  if (!parsed.success) return { error: 'validation' };
  const supabase = await createClient();
  const query = id
    ? supabase.from('testimonials').update(parsed.data).eq('id', id)
    : supabase.from('testimonials').insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath('/admin/testimonials');
  return { success: true };
}

export async function adminDeleteTestimonial(id: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/testimonials');
  return { success: true };
}

export async function adminUpsertFaq(formData: FormData, id?: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const parsed = faqSchema.safeParse({
    question_ar: formData.get('question_ar'),
    question_en: formData.get('question_en'),
    answer_ar: formData.get('answer_ar'),
    answer_en: formData.get('answer_en'),
    is_active: formData.get('is_active') === 'true',
    sort_order: Number(formData.get('sort_order') || 0),
  });
  if (!parsed.success) return { error: 'validation' };
  const supabase = await createClient();
  const query = id
    ? supabase.from('faqs').update(parsed.data).eq('id', id)
    : supabase.from('faqs').insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath('/admin/faqs');
  return { success: true };
}

export async function adminDeleteFaq(id: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('faqs').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/faqs');
  return { success: true };
}

export async function adminUpdateUserStatus(id: string, status: 'active' | 'inactive' | 'suspended'): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('profiles').update({ status }).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/users');
  return { success: true };
}

export async function adminUpdateMessageStatus(id: string, status: 'new' | 'read' | 'replied' | 'archived'): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/messages');
  return { success: true };
}

export async function adminUpdateSetting(key: string, value: Record<string, unknown>): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('site_settings').update({ value }).eq('key', key);
  if (error) return { error: error.message };
  revalidatePath('/admin/settings');
  revalidatePath('/');
  return { success: true };
}
