import { setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { getCustomerOrders } from '@/lib/services/order.service';
import { Link } from '@/i18n/routing';
import { formatSar } from '@/lib/commerce/pricing';

export default async function AccountOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  const orders = await getCustomerOrders(profile.id);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'طلباتي' : 'My orders'}</h1>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {orders.map((order) => (
          <Link key={order.id} href={`/account/orders/${order.order_number}`} className="grid md:grid-cols-5 gap-2 p-4 hover:bg-muted/40 text-sm">
            <span className="font-medium text-gold">{order.order_number}</span>
            <span>{order.pickup_date}</span>
            <span>{order.order_type}</span>
            <span>{formatSar(order.total, locale)}</span>
            <span>{order.status}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
