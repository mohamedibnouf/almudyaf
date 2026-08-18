import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getAgentDashboard } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { firstParam } from '@/lib/ops/query';
import { OpsEmpty } from '@/components/ops/ops-empty';
import { AgentTaskCard } from '@/components/ds/agent-task-card';
import { deliveryStateTone } from '@/lib/ui/status-tone';
import { OpsRealtime } from '@/components/ops/ops-realtime';

const TABS = ['today', 'upcoming', 'active', 'done'] as const;

export default async function AgentHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations('agent');
  const tab = firstParam(query.tab) || 'today';
  let data;
  try {
    data = await getAgentDashboard();
  } catch (error) {
    handleOpsPageError(error, locale, '/account');
  }
  const today = new Date().toISOString().slice(0, 10);
  const orderMap = new Map(data.orders.map((order) => [order.id, order]));
  const grouped = {
    today: data.tasks.filter((task) => (task.scheduled_at || task.assigned_at || '').startsWith(today) && !task.completed_at),
    upcoming: data.tasks.filter((task) => task.scheduled_at && task.scheduled_at.slice(0, 10) > today && !task.completed_at),
    active: data.tasks.filter((task) => ['accepted', 'picked_up', 'on_the_way', 'arrived', 'return_accepted', 'return_on_the_way', 'return_collected'].includes(task.status)),
    done: data.tasks.filter((task) => Boolean(task.completed_at)),
  };
  const items = grouped[tab as keyof typeof grouped] ?? grouped.today;

  return (
    <div className="space-y-4">
      <OpsRealtime table="delivery_tasks" filter={`agent_id=eq.${data.profile.id}`} />
      <div className="grid grid-cols-2 gap-2">
        {TABS.map((item) => (
          <Link
            key={item}
            href={`/agent?tab=${item}`}
            className={`min-h-11 rounded-xl inline-flex items-center justify-center text-sm ${tab === item ? 'bg-gold text-charcoal' : 'bg-muted'}`}
          >
            {t(`tabs.${item}`)}
          </Link>
        ))}
      </div>
      {items.length === 0 ? (
        <OpsEmpty message={t('empty')} />
      ) : (
        items.map((task) => {
          const order = orderMap.get(task.order_id);
          return (
            <Link key={task.id} href={`/agent/tasks/${task.id}`}>
              <AgentTaskCard
                title={order?.customer_name || t('task')}
                status={t(`status.${task.status}` as never)}
                statusTone={deliveryStateTone(task.status)}
                customer={order?.customer_phone || undefined}
                orderNumber={order?.order_number}
                meta={
                  <div className="space-y-1">
                    <p>{task.task_type === 'rental_return' ? t('returnTask') : t('deliveryTask')}</p>
                    <p>{task.scheduled_at || t('unscheduled')}</p>
                  </div>
                }
              />
            </Link>
          );
        })
      )}
    </div>
  );
}
