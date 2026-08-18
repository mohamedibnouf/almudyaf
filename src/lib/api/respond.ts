import { NextResponse } from 'next/server';
import { DomainError } from '@/lib/domain/errors';

export function domainErrorResponse(error: unknown) {
  const code = error instanceof DomainError ? error.code : 'unexpected';
  const status =
    code === 'unauthorized' ? 401 : code === 'forbidden' ? 403 : code === 'notFound' ? 404 : 400;
  if (!(error instanceof DomainError)) {
    console.error('[almudyaf] Unexpected API error');
  }
  return NextResponse.json({ error: code }, { status });
}
