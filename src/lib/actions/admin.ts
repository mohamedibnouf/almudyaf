'use server';

import { demoWriteResult, type ActionResult } from '@/lib/config/demo';
import { isAdmin } from '@/lib/auth/session';
import { categorySchema, faqSchema, pickupSlotSchema, testimonialSchema } from '@/lib/validations/schemas';
import { productAdminSchema } from '@/lib/validations/shop';
import { canTransition, getOrderByNumber } from '@/lib/services/order.service';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { OrderStatus } from '@/types/database';

async function assertAdmin() {
  return isAdmin();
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
    is_active: formData.get('is_active') === 'true',
    sort_order: Number(formData.get('sort_order') || 0),
  });
  if (!parsed.success) return { error: 'validation' };
  const supabase = await createClient();
  const table = formData.get('kind') === 'event' ? 'event_categories' : 'product_categories';
  const query = id
    ? supabase.from(table).update(parsed.data).eq('id', id)
    : supabase.from(table).insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  return { success: true };
}

export async function adminDeleteCategory(id: string, kind: 'product' | 'event' = 'product'): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const table = kind === 'event' ? 'event_categories' : 'product_categories';
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/categories');
  return { success: true };
}

export async function adminUpsertProduct(formData: FormData, id?: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const parsed = productAdminSchema.safeParse({
    name_ar: formData.get('name_ar'),
    name_en: formData.get('name_en'),
    slug: formData.get('slug'),
    sku: formData.get('sku'),
    description_ar: formData.get('description_ar') || undefined,
    description_en: formData.get('description_en') || undefined,
    product_category_id: formData.get('product_category_id') || null,
    event_category_id: formData.get('event_category_id') || null,
    rental_enabled: formData.get('rental_enabled') === 'true',
    purchase_enabled: formData.get('purchase_enabled') === 'true',
    rental_price: formData.get('rental_price') ? Number(formData.get('rental_price')) : undefined,
    purchase_price: formData.get('purchase_price') ? Number(formData.get('purchase_price')) : undefined,
    stock_quantity: Number(formData.get('stock_quantity') || 0),
    is_featured: formData.get('is_featured') === 'true',
    is_active: formData.get('is_active') !== 'false',
  });
  if (!parsed.success) return { error: 'validation' };
  const supabase = await createClient();
  const query = id
    ? supabase.from('products').update(parsed.data).eq('id', id)
    : supabase.from('products').insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath('/admin/products');
  return { success: true };
}

export async function adminDeleteProduct(id: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/products');
  return { success: true };
}

export async function adminUpdateOrderStatus(orderNumber: string, status: OrderStatus, note?: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const order = await getOrderByNumber(orderNumber);
  if (!order) return { error: 'not-found' };
  if (!canTransition(order, status) && status !== 'cancelled') return { error: 'invalid-status' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('orders').update({ status }).eq('id', order.id);
  if (error) return { error: error.message };
  await supabase.from('order_status_history').insert({
    order_id: order.id,
    status,
    note: note || null,
  });
  if (status === 'cancelled') {
    await supabase.from('inventory_reservations').update({ status: 'released' }).eq('order_id', order.id);
  }
  if (status === 'picked_up') {
    await supabase.from('inventory_reservations').update({ status: 'active' }).eq('order_id', order.id);
  }
  if (status === 'returned' || status === 'completed') {
    await supabase.from('inventory_reservations').update({ status: 'completed' }).eq('order_id', order.id);
  }
  revalidatePath('/admin/orders');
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
  return { success: true };
}

export async function adminUpdateUserStatus(id: string, status: 'active' | 'inactive' | 'suspended'): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('profiles').update({ status }).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/customers');
  return { success: true };
}

export async function adminUpsertPickupSlot(formData: FormData): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const parsed = pickupSlotSchema.safeParse({
    slot_date: formData.get('slot_date'),
    start_time: formData.get('start_time'),
    end_time: formData.get('end_time'),
    max_orders: Number(formData.get('max_orders') || 1),
    is_active: formData.get('is_active') !== 'false',
  });
  if (!parsed.success) return { error: 'validation' };
  if (parsed.data.end_time <= parsed.data.start_time) return { error: 'invalid-slot' };
  const supabase = await createClient();
  const { error } = await supabase.from('pickup_slots').insert(parsed.data);
  if (error) return { error: error.message };
  revalidatePath('/admin/pickup-slots');
  return { success: true };
}

export async function adminRecordReturn(formData: FormData): Promise<ActionResult> {
  if (!(await assertAdmin())) return { error: 'unauthorized' };
  const demo = demoWriteResult();
  if (demo) return demo;
  const supabase = await createClient();
  const { error } = await supabase.from('rental_returns').insert({
    order_id: formData.get('order_id'),
    condition: formData.get('condition') || 'normal',
    notes: formData.get('notes') || null,
    late_days: Number(formData.get('late_days') || 0),
    late_fee: Number(formData.get('late_fee') || 0),
    status: 'processed',
    returned_at: new Date().toISOString(),
  });
  if (error) return { error: error.message };
  revalidatePath('/admin/returns');
  return { success: true };
}
