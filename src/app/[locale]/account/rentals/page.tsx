import { setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { getCustomerOrders } from '@/lib/services/order.service';
import { Link } from '@/i18n/routing';

export default async function AccountRentalsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  const orders = (await getCustomerOrders(profile.id)).filter((order) => order.order_type !== 'purchase');

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'تأجيراتي' : 'My rentals'}</h1>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {orders.map((order) => (
          <Link key={order.id} href={`/account/orders/${order.order_number}`} className="block p-4 hover:bg-muted/40">
            <p className="font-medium">{order.order_number}</p>
            <p className="text-sm text-muted-foreground">{order.pickup_date} → {order.return_date} · {order.status}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
