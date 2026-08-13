import { createBrowserClient } from '@supabase/ssr';
import { appConfig } from '@/lib/config/app-config';

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!appConfig.isSupabaseConfigured || !url || !anonKey) {
    throw new Error('Supabase is not configured. Demo Mode should be used instead of creating a client.');
  }

  return createBrowserClient(url, anonKey);
}
