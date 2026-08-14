'use client';

import { useTranslations } from 'next-intl';
import type { OrderStatus, OrderType } from '@/types/database';
import { statusFlow } from '@/lib/commerce/status';
import { cn } from '@/lib/utils/cn';

export function OrderTimeline({ status, orderType }: { status: OrderStatus; orderType: OrderType }) {
  const t = useTranslations('status');
  const flow = statusFlow(orderType);
  const current = flow.indexOf(status);

  return (
    <ol className="space-y-3 text-start">
      {flow.map((step, index) => (
        <li key={step} className="flex items-start gap-3">
          <span className={cn(
            'mt-0.5 h-3 w-3 rounded-full border',
            index <= current ? 'bg-gold border-gold' : 'border-border bg-muted'
          )} />
          <div>
            <p className={cn('text-sm', index === current ? 'font-semibold text-gold' : 'text-muted-foreground')}>
              {t(step)}
            </p>
            {index < flow.length - 1 && <div className="ms-[-22px] mt-2 mb-1 h-4 w-px bg-border" />}
          </div>
        </li>
      ))}
    </ol>
  );
}
