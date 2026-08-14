import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminOrders } from '@/lib/services/order.service';
import { AdminOrderActions } from '@/components/admin/order-actions';
import { Link } from '@/i18n/routing';
import { formatSar } from '@/lib/commerce/pricing';
import type { OrderStatus } from '@/types/database';

export default async function AdminOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale } = await params;
  const { status } = await searchParams;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const { data } = await listAdminOrders(status as OrderStatus | undefined);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'الطلبات' : 'Orders'}</h1>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {data.map((order) => (
          <div key={order.id} className="p-4 flex flex-wrap justify-between gap-3">
            <div>
              <Link href={`/admin/orders/${order.order_number}`} className="font-medium text-gold">{order.order_number}</Link>
              <p className="text-xs text-muted-foreground">{order.customer_name} · {order.order_type} · {formatSar(order.total, locale)}</p>
            </div>
            <AdminOrderActions orderNumber={order.order_number} status={order.status} orderType={order.order_type} />
          </div>
        ))}
      </div>
    </div>
  );
}
