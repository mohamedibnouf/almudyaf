import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getAgentTask } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { AgentTaskActions } from '@/components/ops/agent-task-actions';
import { OpsRealtime } from '@/components/ops/ops-realtime';
import { Button } from '@/components/ui/button';

export default async function AgentTaskPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('agent');
  let data;
  try {
    data = await getAgentTask(id);
  } catch (error) {
    handleOpsPageError(error, locale, '/agent');
  }
  const { task, order, address, nextStatuses, proofUrls } = data;
  const maps =
    address?.latitude && address?.longitude
      ? `https://maps.google.com/?q=${address.latitude},${address.longitude}`
      : address
        ? `https://maps.google.com/?q=${encodeURIComponent([address.city, address.district, address.street, address.building_number].filter(Boolean).join(' '))}`
        : null;

  return (
    <div className="space-y-5">
      <OpsRealtime table="delivery_tasks" filter={`id=eq.${task.id}`} />
      <div className="ds-card-agent space-y-2">
        <p className="ds-caption">{order?.order_number}</p>
        <h1 className="text-xl font-bold">{order?.customer_name}</h1>
        <p>{order?.customer_phone}</p>
        {address && <p className="text-sm text-muted-foreground">{[address.city, address.district, address.street, address.building_number].filter(Boolean).join(' · ')}</p>}
        <p className="text-sm">{task.scheduled_at || t('unscheduled')}</p>
        <p className="text-sm">{task.task_type === 'rental_return' ? t('returnTask') : t('deliveryTask')}</p>
        <p className="text-sm">{t(`status.${task.status}` as never)}</p>
        <ul className="text-sm">
          {order?.items?.map((item) => (
            <li key={item.id}>{item.product?.name_ar || item.product_id} × {item.quantity}</li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {order?.customer_phone && (
          <a href={`tel:${order.customer_phone}`}>
            <Button type="button" variant="secondary" className="w-full">{t('call')}</Button>
          </a>
        )}
        {maps && (
          <a href={maps} target="_blank" rel="noreferrer">
            <Button type="button" variant="secondary" className="w-full">{t('openMap')}</Button>
          </a>
        )}
      </div>
      {proofUrls.length > 0 && (
        <div className="ds-card-agent space-y-2">
          <p className="font-medium">{t('proof')}</p>
          <div className="grid grid-cols-2 gap-2">
            {proofUrls.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-28 w-full rounded-xl object-cover" />
              </a>
            ))}
          </div>
        </div>
      )}
      <AgentTaskActions taskId={task.id} nextStatuses={nextStatuses} />
    </div>
  );
}
