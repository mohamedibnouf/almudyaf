'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { assignOpsDeliveryTask, reassignOpsDeliveryTask } from '@/lib/actions/ops-actions';
import type { DeliveryTaskType, Profile } from '@/types/database';
import { useRouter } from '@/i18n/routing';

export function AssignAgentForm({
  orderId,
  agents,
  taskType = 'delivery',
  taskId,
}: {
  orderId: string;
  agents: Profile[];
  taskType?: DeliveryTaskType;
  taskId?: string;
}) {
  const t = useTranslations('admin');
  const te = useTranslations('errors');
  const router = useRouter();
  const [agentId, setAgentId] = useState(agents[0]?.id ?? '');
  const [loading, setLoading] = useState(false);

  if (!agents.length) return <p className="text-sm text-muted-foreground">{t('noAgents')}</p>;

  async function submit() {
    setLoading(true);
    const result = taskId
      ? await reassignOpsDeliveryTask(taskId, agentId)
      : await assignOpsDeliveryTask({ orderId, agentId, taskType });
    setLoading(false);
    if ('error' in result && result.error) {
      toast.error(te(result.error as never) || te('unexpected'));
      return;
    }
    toast.success(t('saved'));
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2 items-end">
      <label className="text-sm">
        {t('agents')}
        <select className="mt-1 h-11 rounded-xl border border-border bg-card px-3" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>{agent.full_name}</option>
          ))}
        </select>
      </label>
      <Button type="button" size="sm" loading={loading} onClick={submit}>
        {taskId ? t('reassign') : t('assign')}
      </Button>
    </div>
  );
}
