import { createClient } from '@/lib/supabase/server';
import { isDemoMode, isSupabaseConfigured } from '@/lib/supabase/env';
import { getDemoRole, hasDemoSession } from '@/lib/demo/auth';
import { demoAdmin, demoAgent, demoCustomer, demoStaff, demoWarehouse } from '@/lib/demo/data';
import { isPrivileged } from '@/lib/domain/authz';
import type { Profile, UserRole } from '@/types/database';

export async function getSession() {
  if (isDemoMode()) {
    const role = await getDemoRole();
    if (!role) return null;
    const profile = demoProfileForRole(role);
    return { id: profile.user_id };
  }
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

function demoProfileForRole(role: NonNullable<Awaited<ReturnType<typeof getDemoRole>>>): Profile {
  if (role === 'admin') return demoAdmin;
  if (role === 'staff') return demoStaff;
  if (role === 'warehouse') return demoWarehouse;
  if (role === 'agent') return demoAgent;
  return demoCustomer;
}

export async function getProfile(): Promise<Profile | null> {
  if (isDemoMode()) {
    const role = await getDemoRole();
    if (!role) return null;
    return demoProfileForRole(role);
  }
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
  return data;
}

export async function isAdmin(): Promise<boolean> {
  const profile = await getProfile();
  return isPrivileged(profile);
}

export function hasRole(profile: Profile | null, roles: UserRole[]): boolean {
  if (!profile) return false;
  return roles.includes(profile.role);
}

export { hasDemoSession };
