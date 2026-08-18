export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Local development fallback only.
 * Always false in production builds so customers never receive demo data.
 */
export function isDemoMode() {
  if (process.env.NODE_ENV === 'production') return false;
  if (isSupabaseConfigured()) return false;
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'false') return false;
  return true;
}
