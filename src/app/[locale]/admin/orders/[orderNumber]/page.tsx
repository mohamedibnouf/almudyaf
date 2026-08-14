import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { getOrderByNumber, getOrderHistory } from '@/lib/services/order.service';
import { OrderTimeline } from '@/components/orders/order-timeline';
import { AdminOrderActions } from '@/components/admin/order-actions';
import { formatSar } from '@/lib/commerce/pricing';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale, orderNumber } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const order = await getOrderByNumber(orderNumber);
  if (!order) notFound();
  const history = await getOrderHistory(order.id);

  return (
    <div className="space-y-6">
      <div className="flex justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{order.order_number}</h1>
          <p className="text-muted-foreground">{order.customer_name} · {order.customer_phone}</p>
        </div>
        <AdminOrderActions orderNumber={order.order_number} status={order.status} orderType={order.order_type} />
      </div>
      <OrderTimeline status={order.status} orderType={order.order_type} />
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {order.order_items?.map((item) => (
          <div key={item.id} className="p-4 flex justify-between text-sm">
            <span>{item.item_type} ×{item.quantity}</span>
            <span>{formatSar(item.subtotal, locale)}</span>
          </div>
        ))}
      </div>
      <ul className="text-xs text-muted-foreground space-y-1">
        {history.map((item) => <li key={item.id}>{item.status} · {item.note}</li>)}
      </ul>
    </div>
  );
}
