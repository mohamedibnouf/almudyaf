'use server';

import { appConfig } from '@/lib/config/app-config';
import { createClient } from '@/lib/supabase/server';
import { loginSchema, registerSchema, forgotPasswordSchema, resetPasswordSchema } from '@/lib/validations/schemas';
import { siteConfig } from '@/config/site';
import type { ActionResult } from '@/lib/config/demo';

const DEMO_AUTH_UNAVAILABLE = { error: 'demo' as const };

export async function signIn(formData: FormData): Promise<ActionResult> {
  if (appConfig.isDemoMode) return DEMO_AUTH_UNAVAILABLE;

  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message };
  return { success: true };
}

export async function signUp(formData: FormData): Promise<ActionResult> {
  if (appConfig.isDemoMode) return DEMO_AUTH_UNAVAILABLE;

  const parsed = registerSchema.safeParse({
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phone: formData.get('phone') || undefined,
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
      },
      emailRedirectTo: `${siteConfig.url}/ar/login`,
    },
  });
  if (error) return { error: error.message };
  return { success: true };
}

export async function requestPasswordReset(formData: FormData): Promise<ActionResult> {
  if (appConfig.isDemoMode) return DEMO_AUTH_UNAVAILABLE;

  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get('email'),
  });
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteConfig.url}/ar/reset-password`,
  });
  if (error) return { error: error.message };
  return { success: true };
}

export async function updatePassword(formData: FormData): Promise<ActionResult> {
  if (appConfig.isDemoMode) return DEMO_AUTH_UNAVAILABLE;

  const parsed = resetPasswordSchema.safeParse({
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };
  return { success: true };
}
