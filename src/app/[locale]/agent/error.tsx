'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export default function AgentError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('errors');
  return (
    <div className="ds-card-agent p-6 space-y-4">
      <p>{t('unexpected')}</p>
      <Button type="button" onClick={reset}>{t('tryAgain')}</Button>
    </div>
  );
}
