import { redirect } from 'next/navigation';
import { appConfig } from '@/lib/config/app-config';
import { demoAdminProfile, demoUserProfile } from '@/lib/mock';
import { getProfile } from '@/lib/auth/session';
import type { Profile } from '@/types/database';

export async function requireProfile(locale: string): Promise<Profile> {
  if (appConfig.isDemoMode) {
    return demoUserProfile;
  }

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
  if (appConfig.isDemoMode) {
    return demoAdminProfile;
  }

  const profile = await requireProfile(locale);
  if (profile.role !== 'admin' && profile.role !== 'super_admin') {
    redirect(`/${locale}/dashboard`);
  }
  return profile;
}
