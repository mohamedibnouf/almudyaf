import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth/session';
import type { Profile } from '@/types/database';

export async function requireProfile(locale: string): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) {
    redirect(`/${locale}/login`);
  }
  if (profile.status !== 'active') {
    redirect(`/${locale}/login`);
  }
  return profile;
}

export async function requireAdmin(locale: string): Promise<Profile> {
  const profile = await requireProfile(locale);
  if (profile.role !== 'admin' && profile.role !== 'super_admin') {
    redirect(`/${locale}/dashboard`);
  }
  return profile;
}
