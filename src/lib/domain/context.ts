import { isDemoMode, isSupabaseConfigured } from '@/lib/supabase/env';
import { getProfile } from '@/lib/auth/session';
import { demoRepositories } from '@/lib/domain/adapters/demo';
import { supabaseRepositories } from '@/lib/domain/adapters/supabase';
import type { DomainActor } from '@/lib/domain/authz';
import type { Repositories } from '@/lib/domain/ports';

export function getRepositories(): Repositories {
  if (isSupabaseConfigured()) {
    return supabaseRepositories;
  }
  if (isDemoMode()) {
    return demoRepositories;
  }
  console.error(
    '[almudyaf] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in production'
  );
  throw new Error('CONFIG_UNAVAILABLE');
}

export async function getDomainActor(): Promise<DomainActor> {
  return { profile: await getProfile() };
}

export async function getDomainContext() {
  return {
    repos: getRepositories(),
    actor: await getDomainActor(),
  };
}
