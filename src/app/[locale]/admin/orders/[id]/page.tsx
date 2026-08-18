import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getOpsOrder } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { AdminStatusButtons } from '@/components/admin/status-buttons';
import { OrderTimeline } from '@/components/orders/order-timeline';
import { AssignAgentForm } from '@/components/ops/assign-agent-form';
import { ReturnActions } from '@/components/ops/return-actions';
import { OpsRealtime } from '@/components/ops/ops-realtime';
import { customerVisibleTimeline } from '@/lib/domain/orders/status';
import { formatSar } from '@/lib/utils/money';
import { canAssignDeliveryTasks } from '@/lib/domain/authz';
import { getDomainActor } from '@/lib/domain/context';
import type { Locale } from '@/config/site';

export default async function AdminOrderDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  let data;
  try {
    data = await getOpsOrder(id);
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const actor = await getDomainActor();
  const { order, history, tasks, address, branch, returns, nextStatuses, agents } = data;
  const loc = locale as Locale;

  return (
    <div className="space-y-6 max-w-4xl">
      <OpsRealtime table="orders" filter={`id=eq.${order.id}`} />
      <div>
        <h1 className="text-2xl font-bold">{order.order_number}</h1>
        <p className="text-muted-foreground">
          {t(`orders.${order.order_type}`)} · {t(`orders.${order.status}`)}
        </p>
      </div>
      <div className="ds-card-admin space-y-2 text-sm">
        <p>{t('admin.customer')}: {order.customer_name}</p>
        <p>{t('admin.phone')}: {order.customer_phone}</p>
        {order.customer_email && <p>{t('admin.email')}: {order.customer_email}</p>}
        <p>{t('admin.fulfillment')}: {order.fulfillment_method === 'delivery' ? t('admin.delivery') : t('admin.pickup')}</p>
        {branch && <p>{t('admin.branches')}: {locale === 'ar' ? branch.name_ar : branch.name_en || branch.name_ar}</p>}
        {address && (
          <p>
            {t('admin.address')}: {[address.city, address.district, address.street, address.building_number].filter(Boolean).join(' · ')}
          </p>
        )}
        {order.pickup_date && <p>{t('admin.pickupSlot')}: {order.pickup_date} {order.pickup_time}</p>}
        {order.items?.some((item) => item.rental_start_date) && (
          <p>
            {t('admin.rentalDates')}: {order.items.find((item) => item.rental_start_date)?.rental_start_date} → {order.items.find((item) => item.rental_end_date)?.rental_end_date}
          </p>
        )}
        <p>{t('admin.created')}: {order.created_at}</p>
        <p>{t('admin.updated')}: {order.updated_at}</p>
      </div>
      <AdminStatusButtons orderId={order.id} nextStatuses={nextStatuses} />
      <ul className="rounded-2xl border border-border bg-card divide-y">
        {order.items?.map((item) => (
          <li key={item.id} className="p-4 flex justify-between gap-3">
            <span>{item.product?.name_ar || item.product_id} × {item.quantity}</span>
            <span>{formatSar(item.subtotal, loc)}</span>
          </li>
        ))}
      </ul>
      <div className="ds-card-admin grid sm:grid-cols-2 gap-2 text-sm">
        <p>{t('admin.subtotal')}: {formatSar(order.subtotal, loc)}</p>
        <p>{t('admin.vat')}: {formatSar(order.vat, loc)}</p>
        <p>{t('admin.deliveryFee')}: {formatSar(order.delivery_fee, loc)}</p>
        <p>{t('admin.deposit')}: {formatSar(order.deposit, loc)}</p>
        <p className="font-semibold">{t('admin.total')}: {formatSar(order.total, loc)}</p>
      </div>
      <OrderTimeline statuses={customerVisibleTimeline(order.order_type, order.fulfillment_method)} current={order.status} />
      <section className="ds-card-admin space-y-2">
        <h2 className="font-semibold">{t('admin.history')}</h2>
        {history.map((entry) => (
          <p key={entry.id} className="text-sm text-muted-foreground">
            {entry.created_at} · {t(`orders.${entry.status}`)} · {entry.actor_role} {entry.note ? `· ${entry.note}` : ''}
          </p>
        ))}
      </section>
      {order.fulfillment_method === 'delivery' && canAssignDeliveryTasks(actor) && (
        <section className="ds-card-admin space-y-3">
          <h2 className="font-semibold">{t('admin.delivery')}</h2>
          {tasks.map((task) => (
            <div key={task.id} className="text-sm space-y-2">
              <p>{task.task_type} · {task.status}</p>
              <AssignAgentForm orderId={order.id} agents={agents} taskId={task.id} taskType={task.task_type} />
            </div>
          ))}
          {!tasks.length && <AssignAgentForm orderId={order.id} agents={agents} taskType="delivery" />}
        </section>
      )}
      {order.order_type === 'rental' && (
        <section className="ds-card-admin space-y-3">
          <h2 className="font-semibold">{t('admin.returns')}</h2>
          {returns.map((item) => (
            <p key={item.id} className="text-sm">{item.status} · {item.condition}</p>
          ))}
          {!returns.length && <ReturnActions order={order} />}
        </section>
      )}
    </div>
  );
}
