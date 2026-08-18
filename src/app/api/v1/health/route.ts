import { NextResponse } from 'next/server';
import { isDemoMode, isSupabaseConfigured } from '@/lib/supabase/env';
import { runDomainInvariantChecks } from '@/lib/domain/verify-invariants';

export async function GET() {
  const configured = isSupabaseConfigured();
  const failures = runDomainInvariantChecks();
  const ok = configured && failures.length === 0;
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ ok });
  }
  return NextResponse.json({
    ok,
    mode: configured ? 'supabase' : isDemoMode() ? 'development' : 'unconfigured',
    invariantFailures: failures,
  });
}
