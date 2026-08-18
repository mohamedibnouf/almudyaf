'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { updateOpsDeliveryStatus, uploadOpsDeliveryProof } from '@/lib/actions/ops-actions';
import type { DeliveryTaskStatus } from '@/types/database';
import { useRouter } from '@/i18n/routing';

export function AgentTaskActions({
  taskId,
  nextStatuses,
}: {
  taskId: string;
  nextStatuses: DeliveryTaskStatus[];
}) {
  const t = useTranslations('agent');
  const te = useTranslations('errors');
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function apply(status: DeliveryTaskStatus) {
    setLoading(status);
    const result = await updateOpsDeliveryStatus(taskId, status);
    setLoading(null);
    if ('error' in result && result.error) {
      toast.error(te(result.error as never) || te('unexpected'));
      return;
    }
    toast.success(t('updated'));
    router.refresh();
  }

  async function upload(formData: FormData) {
    const result = await uploadOpsDeliveryProof(taskId, formData);
    if ('error' in result && result.error) {
      toast.error(te('unexpected'));
      return;
    }
    toast.success(t('updated'));
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2">
        {nextStatuses.map((status) => (
          <Button
            key={status}
            variant={status === 'failed' ? 'danger' : 'dark'}
            className="min-h-11 w-full"
            loading={loading === status}
            onClick={() => apply(status)}
          >
            {t(`actions.${status}` as never)}
          </Button>
        ))}
      </div>
      <form action={upload} className="ds-card-agent space-y-3">
        <p className="font-medium">{t('proof')}</p>
        <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required />
        <textarea name="notes" className="w-full min-h-20 rounded-xl border border-border p-3" placeholder={t('notes')} />
        <Button type="submit" variant="secondary" className="w-full">{t('uploadProof')}</Button>
      </form>
    </div>
  );
}
