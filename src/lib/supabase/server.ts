import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { appConfig } from '@/lib/config/app-config';

export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!appConfig.isSupabaseConfigured || !url || !anonKey) {
    throw new Error('Supabase is not configured. Demo Mode should be used instead of creating a client.');
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component — ignore
        }
      },
    },
  });
}
