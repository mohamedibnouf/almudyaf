import { appConfig } from '@/lib/config/app-config';
import { demoUserProfile } from '@/lib/mock';
import { createClient } from '@/lib/supabase/server';
import type { Profile, UserRole } from '@/types/database';

export async function getSession() {
  if (appConfig.isDemoMode) {
    return null;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getProfile(): Promise<Profile | null> {
  if (appConfig.isDemoMode) {
    return demoUserProfile;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return data;
}

export async function isAdmin(): Promise<boolean> {
  if (appConfig.isDemoMode) {
    return true;
  }

  const profile = await getProfile();
  return profile?.role === 'admin' || profile?.role === 'super_admin';
}

export function hasRole(profile: Profile | null, roles: UserRole[]): boolean {
  if (!profile) return false;
  return roles.includes(profile.role);
}
