'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errors');
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold mb-2">{t('serverError')}</h1>
      <p className="text-muted-foreground mb-8">{t('serverErrorDesc')}</p>
      <Button onClick={reset}>{error.digest ? t('goHome') : t('goHome')}</Button>
    </div>
  );
}
