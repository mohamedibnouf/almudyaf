'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { createOpsReturn, processOpsReturn } from '@/lib/actions/ops-actions';
import type { Order } from '@/types/database';
import { useRouter } from '@/i18n/routing';

export function ReturnActions({ order }: { order: Order }) {
  const t = useTranslations('admin');
  const te = useTranslations('errors');
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function create() {
    setLoading(true);
    const result = await createOpsReturn({
      orderId: order.id,
      items: (order.items || []).map((item) => ({
        productId: item.product_id,
        expectedQuantity: item.quantity,
        returnedQuantity: item.quantity,
      })),
    });
    setLoading(false);
    if ('error' in result && result.error) {
      toast.error(te(result.error as never) || te('unexpected'));
      return;
    }
    toast.success(t('saved'));
    router.refresh();
  }

  return (
    <Button size="sm" loading={loading} onClick={create}>
      {t('createReturn')}
    </Button>
  );
}

export function ProcessReturnButton({ returnId, orderId }: { returnId: string; orderId: string }) {
  const t = useTranslations('admin');
  const te = useTranslations('errors');
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    const result = await processOpsReturn(returnId, orderId);
    setLoading(false);
    if ('error' in result && result.error) {
      toast.error(te(result.error as never) || te('unexpected'));
      return;
    }
    toast.success(t('saved'));
    router.refresh();
  }

  return (
    <Button size="sm" loading={loading} onClick={run}>
      {t('processReturn')}
    </Button>
  );
}
