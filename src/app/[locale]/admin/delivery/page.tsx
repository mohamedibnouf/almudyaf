import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getOpsDelivery } from '@/lib/services/ops.service';
import { firstParam, numberParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty, OpsPager } from '@/components/ops/ops-empty';
import { AssignAgentForm } from '@/components/ops/assign-agent-form';
import { OpsRealtime } from '@/components/ops/ops-realtime';
import type { DeliverySearchFilters } from '@/lib/domain/ports';
import { Badge } from '@/components/ui/badge';
import { deliveryStateTone } from '@/lib/ui/status-tone';

const SECTIONS = ['unassigned', 'assigned', 'in_progress', 'completed', 'failed'] as const;

export default async function AdminDeliveryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations('admin');
  const section = firstParam(query.section) || 'unassigned';
  const page = numberParam(query.page);
  const filters: DeliverySearchFilters = { page, pageSize: 20 };
  if (section === 'unassigned') filters.status = 'unassigned';
  if (section === 'failed') filters.status = 'failed';
  if (section === 'completed') filters.status = 'delivered';
  if (section === 'assigned') filters.status = 'assigned';
  if (section === 'in_progress') filters.status = 'on_the_way';
  let data;
  try {
    data = await getOpsDelivery(filters);
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const realtimeFilter =
    section === 'unassigned'
      ? 'agent_id=is.null'
      : section === 'failed'
        ? 'status=eq.failed'
        : section === 'completed'
          ? 'status=eq.delivered'
          : section === 'assigned'
            ? 'status=eq.assigned'
            : 'status=eq.on_the_way';
  const orderMap = new Map(data.orders.map((order) => [order.id, order]));

  return (
    <div className="space-y-6">
      <OpsRealtime table="delivery_tasks" filter={realtimeFilter} />
      <h1 className="text-2xl font-bold">{t('delivery')}</h1>
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((item) => (
          <Link
            key={item}
            href={`/admin/delivery?section=${item}`}
            className={`min-h-11 px-3 inline-flex items-center rounded-xl text-sm ${section === item ? 'bg-gold/15 text-gold' : 'bg-muted text-muted-foreground'}`}
          >
            {t(`deliverySection.${item}`)}
          </Link>
        ))}
      </div>
      {data.items.length === 0 ? (
        <OpsEmpty message={t('emptyTasks')} />
      ) : (
        <div className="space-y-3">
          {data.items.map((task) => {
            const order = orderMap.get(task.order_id);
            return (
              <div key={task.id} className="ds-card-admin space-y-3">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link href={`/admin/orders/${task.order_id}`} className="font-medium text-gold">{order?.order_number || task.order_id}</Link>
                    <p className="text-sm text-muted-foreground">{order?.customer_name} · {order?.customer_phone}</p>
                    <p className="text-sm">{task.scheduled_at || t('unscheduled')}</p>
                  </div>
                  <Badge tone={deliveryStateTone(task.status)}>{t(`taskStatus.${task.status}` as never)}</Badge>
                </div>
                {data.canAssign && (
                  <AssignAgentForm
                    orderId={task.order_id}
                    agents={data.agents}
                    taskId={task.id}
                    taskType={task.task_type}
                  />
                )}
              </div>
            );
          })}
          <OpsPager page={data.page} pageSize={data.pageSize} total={data.total} href={(p) => `/admin/delivery?section=${section}&page=${p}`} />
        </div>
      )}
    </div>
  );
}
