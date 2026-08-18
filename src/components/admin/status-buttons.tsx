'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { changeOrderStatus } from '@/lib/actions/actions';
import type { OrderStatus } from '@/types/database';
import { useRouter } from '@/i18n/routing';

export function AdminStatusButtons({
  orderId,
  nextStatuses,
}: {
  orderId: string;
  nextStatuses: OrderStatus[];
}) {
  const t = useTranslations();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  if (!nextStatuses.length) return null;

  async function apply(status: OrderStatus) {
    setLoading(status);
    const result = await changeOrderStatus(orderId, status);
    setLoading(null);
    if ('error' in result && result.error) {
      toast.error(t(`errors.${result.error}` as never) || t('errors.unexpected'));
      return;
    }
    toast.success(t('admin.statusUpdated'));
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      {nextStatuses.map((status) => (
        <Button
          key={status}
          size="sm"
          variant="outline"
          loading={loading === status}
          onClick={() => apply(status)}
        >
          {t(`admin.actions.${status}` as never)}
        </Button>
      ))}
    </div>
  );
}
