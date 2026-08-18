'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('errors');
  return (
    <div className="ds-card-admin p-8 space-y-4 max-w-lg">
      <p className="font-medium">{t('unexpected')}</p>
      <Button type="button" onClick={reset}>{t('tryAgain')}</Button>
    </div>
  );
}
