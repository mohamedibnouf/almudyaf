import { cookies } from 'next/headers';
import { DEMO_COOKIE_VALUES, DEMO_SESSION_COOKIE, parseDemoRole, type DemoRole } from '@/lib/demo/constants';
import { isDemoMode } from '@/lib/supabase/env';

export type { DemoRole };

export async function hasDemoSession() {
  const store = await cookies();
  return parseDemoRole(store.get(DEMO_SESSION_COOKIE)?.value) !== null;
}

export async function getDemoRole(): Promise<DemoRole | null> {
  const store = await cookies();
  return parseDemoRole(store.get(DEMO_SESSION_COOKIE)?.value);
}

export async function setDemoSession(role: DemoRole = 'user') {
  if (!isDemoMode()) return;
  const store = await cookies();
  store.set(DEMO_SESSION_COOKIE, DEMO_COOKIE_VALUES[role], {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearDemoSession() {
  const store = await cookies();
  store.delete(DEMO_SESSION_COOKIE);
}
