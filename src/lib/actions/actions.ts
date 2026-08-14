'use server';

import { appConfig } from '@/lib/config/app-config';
import { demoWriteResult, type ActionResult } from '@/lib/config/demo';
import { checkoutSchema, trackOrderSchema } from '@/lib/validations/shop';
import { contactSchema, profileSchema } from '@/lib/validations/schemas';
import { createDemoOrder, getOrderByNumber, trackOrder } from '@/lib/services/order.service';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth/session';
import { revalidatePath } from 'next/cache';
import { formatOrderNumber, nextOrderSequence } from '@/lib/commerce/order-number';
import { quoteCart } from '@/lib/services/order.service';

export async function submitContact(formData: FormData): Promise<ActionResult> {
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone') || undefined,
    subject: formData.get('subject'),
    message: formData.get('message'),
  });
  if (!parsed.success) return { error: 'validation' };

  const demo = demoWriteResult();
  if (demo) return demo;

  const supabase = await createClient();
  const { error } = await supabase.from('contact_messages').insert(parsed.data);
  if (error) return { error: error.message };
  return { success: true };
}

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const parsed = profileSchema.safeParse({
    full_name: formData.get('full_name'),
    phone: formData.get('phone') || undefined,
    avatar_url: formData.get('avatar_url') || undefined,
  });
  if (!parsed.success) return { error: 'validation' };

  const demo = demoWriteResult();
  if (demo) return demo;

  const supabase = await createClient();
  const { error } = await supabase.from('profiles').update(parsed.data).eq('id', profile.id);
  if (error) return { error: error.message };
  revalidatePath('/account');
  return { success: true };
}

export async function placeOrder(payload: unknown): Promise<ActionResult> {
  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) return { error: 'validation' };

  if (appConfig.isDemoMode) {
    const created = await createDemoOrder({
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      customerEmail: parsed.data.customerEmail,
      pickupDate: parsed.data.pickupDate,
      pickupTime: parsed.data.pickupTime,
      pickupSlotId: parsed.data.pickupSlotId || undefined,
      returnDate: parsed.data.returnDate,
      returnTime: parsed.data.returnTime,
      notes: parsed.data.notes,
      items: parsed.data.items,
    });
    if ('error' in created) return { error: created.error };
    return { success: true, demo: true, data: created.order };
  }

  const quoted = await quoteCart(parsed.data.items);
  if ('error' in quoted) return { error: quoted.error };

  const profile = await getProfile();
  const supabase = await createClient();
  const { data: existing } = await supabase.from('orders').select('order_number');
  const orderNumber = formatOrderNumber(
    nextOrderSequence((existing || []).map((row) => row.order_number as string))
  );

  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      order_number: orderNumber,
      customer_id: profile?.id || null,
      customer_name: parsed.data.customerName,
      customer_phone: parsed.data.customerPhone,
      customer_email: parsed.data.customerEmail || null,
      status: 'new',
      order_type: quoted.totals.orderType,
      payment_status: 'pay_on_pickup',
      payment_method: 'pay_on_pickup',
      subtotal: quoted.totals.subtotal,
      rental_subtotal: quoted.totals.rentalSubtotal,
      purchase_subtotal: quoted.totals.purchaseSubtotal,
      discount: quoted.totals.discount,
      vat: quoted.totals.vat,
      deposit: quoted.totals.deposit,
      total: quoted.totals.total,
      pickup_slot_id: parsed.data.pickupSlotId || null,
      pickup_date: parsed.data.pickupDate,
      pickup_time: parsed.data.pickupTime,
      return_date: parsed.data.returnDate || null,
      return_time: parsed.data.returnTime || null,
      notes: parsed.data.notes || null,
    })
    .select()
    .single();

  if (error || !order) return { error: error?.message || 'order-failed' };

  const { error: itemsError } = await supabase.from('order_items').insert(
    quoted.lines.map((line) => ({
      order_id: order.id,
      product_id: line.productId,
      item_type: line.itemType,
      quantity: line.quantity,
      unit_price: line.unitPrice,
      rental_days: line.rentalDays,
      subtotal: line.subtotal,
      rental_start_date: line.rentalStartDate,
      rental_end_date: line.rentalEndDate,
    }))
  );
  if (itemsError) return { error: itemsError.message };

  const rentalLines = quoted.lines.filter((line) => line.itemType === 'rental' && line.rentalStartDate && line.rentalEndDate);
  if (rentalLines.length > 0) {
    await supabase.from('inventory_reservations').insert(
      rentalLines.map((line) => ({
        product_id: line.productId,
        order_id: order.id,
        quantity: line.quantity,
        start_date: line.rentalStartDate,
        end_date: line.rentalEndDate,
        status: 'reserved',
      }))
    );
  }

  await supabase.from('order_status_history').insert({
    order_id: order.id,
    status: 'new',
    note: 'تم إنشاء الطلب',
    changed_by: profile?.id || null,
  });

  const saved = await getOrderByNumber(orderNumber);
  return { success: true, data: saved };
}

export async function lookupOrder(formData: FormData): Promise<ActionResult> {
  const parsed = trackOrderSchema.safeParse({
    orderNumber: formData.get('orderNumber'),
    phone: formData.get('phone'),
  });
  if (!parsed.success) return { error: 'validation' };
  const order = await trackOrder(parsed.data.orderNumber.trim().toUpperCase(), parsed.data.phone);
  if (!order) return { error: 'not-found' };
  return { success: true, data: order };
}

export async function signOut() {
  if (appConfig.isDemoMode) return;
  const supabase = await createClient();
  await supabase.auth.signOut();
}
