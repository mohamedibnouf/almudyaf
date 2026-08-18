'use server';

import { createClient } from '@/lib/supabase/server';
import {
  addressSchema,
  checkoutSchema,
  contactSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  updatePasswordSchema,
  type CheckoutInput,
} from '@/lib/validations/schemas';
import { getProfile } from '@/lib/auth/session';
import { isDemoMode, isSupabaseConfigured } from '@/lib/supabase/env';
import { clearDemoSession, setDemoSession, type DemoRole } from '@/lib/demo/auth';
import { placeOrder, trackOrder, updateOrderStatus } from '@/lib/services/order.service';
import { saveMyAddress } from '@/lib/services/address.service';
import { siteConfig } from '@/config/site';
import type { OrderStatus } from '@/types/database';
import { revalidatePath } from 'next/cache';

export async function signInDemo(role: DemoRole = 'user') {
  if (!isDemoMode()) {
    console.error('[almudyaf] Demo session is only available in local development');
    return { error: 'unexpected' };
  }
  await setDemoSession(role);
  return { success: true };
}

export async function signInWithPassword(email: string, password: string) {
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) return { error: 'validation' };
  if (!isSupabaseConfigured()) {
    console.error('[almudyaf] Sign-in requires Supabase configuration');
    return { error: 'unexpected' };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: 'invalidCredentials' };
  return { success: true };
}

export async function signUpWithPassword(input: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
}) {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || 'validation' };
  if (!isSupabaseConfigured()) {
    console.error('[almudyaf] Sign-up requires Supabase configuration');
    return { error: 'unexpected' };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
      },
    },
  });
  if (error) {
    console.error('[almudyaf] Sign-up failed', error.message);
    return { error: 'authFailed' };
  }
  return { success: true };
}

export async function requestPasswordReset(email: string, locale = 'ar') {
  const parsed = loginSchema.pick({ email: true }).safeParse({ email });
  if (!parsed.success) return { error: 'validation' };
  if (!isSupabaseConfigured()) {
    console.error('[almudyaf] Password reset requires Supabase configuration');
    return { error: 'unexpected' };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteConfig.url.replace(/\/$/, '')}/api/auth/callback?next=/${locale}/reset-password`,
  });
  if (error) {
    console.error('[almudyaf] Password reset failed', error.message);
    return { error: 'unexpected' };
  }
  return { success: true };
}

export async function updatePassword(password: string, confirmPassword: string) {
  const parsed = updatePasswordSchema.safeParse({ password, confirmPassword });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || 'validation' };
  if (!isSupabaseConfigured()) {
    console.error('[almudyaf] Password update requires Supabase configuration');
    return { error: 'unexpected' };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    console.error('[almudyaf] Password update failed');
    return { error: 'unexpected' };
  }
  return { success: true };
}

export async function signOut() {
  if (isDemoMode()) {
    await clearDemoSession();
    return;
  }
  if (!isSupabaseConfigured()) return;
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function submitContact(formData: FormData) {
  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    phone: (formData.get('phone') as string) || undefined,
    subject: formData.get('subject') as string,
    message: formData.get('message') as string,
  };
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };
  if (isDemoMode()) return { success: true };

  const supabase = await createClient();
  const { error } = await supabase.from('contact_messages').insert(parsed.data);
  if (error) {
    console.error('[almudyaf] Contact submit failed', error.message);
    return { error: 'unexpected' };
  }
  return { success: true };
}

export async function updateProfile(formData: FormData) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };
  const raw = {
    full_name: formData.get('full_name') as string,
    phone: (formData.get('phone') as string) || undefined,
  };
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };
  if (isDemoMode()) return { success: true };

  const supabase = await createClient();
  const { error } = await supabase.from('profiles').update(parsed.data).eq('id', profile.id);
  if (error) {
    console.error('[almudyaf] Profile update failed', error.message);
    return { error: 'unexpected' };
  }
  revalidatePath('/account/profile');
  return { success: true };
}

export async function submitOrder(checkout: CheckoutInput) {
  const parsed = checkoutSchema.safeParse(checkout);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'validation' };
  }
  const result = await placeOrder(parsed.data);
  if (result.error) return { error: result.error };
  revalidatePath('/account');
  revalidatePath('/admin');
  return { success: true, orderNumber: result.order?.order_number, orderId: result.order?.id };
}

export async function saveDeliveryAddress(input: {
  label?: string;
  city: string;
  district?: string;
  street: string;
  buildingNumber?: string;
  additionalInformation?: string;
  latitude?: number | null;
  longitude?: number | null;
}) {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return { error: 'validation' };
  try {
    const address = await saveMyAddress(parsed.data);
    revalidatePath('/account/addresses');
    return { success: true, address };
  } catch {
    return { error: 'addressSaveFailed' };
  }
}

export async function lookupOrder(orderNumber: string, phone: string) {
  const order = await trackOrder(orderNumber, phone);
  if (!order) return { error: 'notFound' };
  return { order };
}

export async function changeOrderStatus(orderId: string, status: OrderStatus, note?: string) {
  const result = await updateOrderStatus(orderId, status, note);
  if (result.error) return result;
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}
