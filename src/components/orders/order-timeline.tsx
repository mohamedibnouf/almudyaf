'use client';

import { useTranslations } from 'next-intl';
import type { OrderStatus } from '@/types/database';
import { cn } from '@/lib/utils/cn';

export function OrderTimeline({
  statuses,
  current,
}: {
  statuses: OrderStatus[];
  current: OrderStatus;
}) {
  const t = useTranslations('orders');
  if (current === 'cancelled') {
    return (
      <div className="rounded-3xl bg-error/5 p-5">
        <p className="font-semibold text-error">{t('cancelled')}</p>
        <p className="text-sm text-muted-foreground mt-1">{t('cancelledDesc')}</p>
      </div>
    );
  }

  const currentIndex = Math.max(0, statuses.indexOf(current));

  return (
    <ol className="space-y-0">
      {statuses.map((status, index) => {
        const done = index <= currentIndex;
        const active = index === currentIndex;
        return (
          <li key={status} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'mt-1 w-3.5 h-3.5 rounded-full border',
                  done ? 'bg-gold border-gold' : 'bg-background border-border',
                  active && 'ring-4 ring-gold/20'
                )}
              />
              {index < statuses.length - 1 && (
                <div className={cn('w-px flex-1 min-h-10', done ? 'bg-gold/50' : 'bg-border')} />
              )}
            </div>
            <div className="pb-7">
              <p className={cn('text-sm font-medium', active ? 'text-foreground' : done ? 'text-foreground' : 'text-muted-foreground')}>
                {t(status)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
