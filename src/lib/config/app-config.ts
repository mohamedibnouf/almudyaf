function configured(value: string | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export const isSupabaseConfigured =
  configured(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  configured(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const appConfig = {
  isSupabaseConfigured,
  isDemoMode: !isSupabaseConfigured,
} as const;
