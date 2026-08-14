import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminOrders } from '@/lib/services/order.service';
import { Link } from '@/i18n/routing';

export default async function AdminRentalsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const { data } = await listAdminOrders();
  const rentals = data.filter((order) => order.order_type !== 'purchase');

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'التأجير' : 'Rentals'}</h1>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {rentals.map((order) => (
          <Link key={order.id} href={`/admin/orders/${order.order_number}`} className="block p-4 hover:bg-muted/40">
            <p className="font-medium">{order.order_number}</p>
            <p className="text-xs text-muted-foreground">{order.pickup_date} → {order.return_date} · {order.status}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
