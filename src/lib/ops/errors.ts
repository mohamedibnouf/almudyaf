import { notFound, redirect } from 'next/navigation';
import { DomainError } from '@/lib/domain/errors';

export function handleOpsPageError(error: unknown, locale: string, fallback = '/admin'): never {
  if (error instanceof DomainError && error.code === 'forbidden') {
    redirect(`/${locale}${fallback}`);
  }
  if (error instanceof DomainError && error.code === 'notFound') notFound();
  throw error;
}
