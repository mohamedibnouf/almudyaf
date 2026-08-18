import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProfile } from '@/lib/auth/session';
import { getCustomerOrders } from '@/lib/services/order.service';

export default async function AccountPickupsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const profile = await getProfile();
  const orders = (profile ? await getCustomerOrders(profile.id) : []).filter((o) =>
    ['confirmed', 'preparing', 'ready_for_pickup'].includes(o.status)
  );
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('account.pickups')}</h1>
      {orders.map((order) => (
        <div key={order.id} className="p-4 rounded-2xl border border-border bg-card">
          <p className="font-medium">{order.order_number}</p>
          <p className="text-sm text-muted-foreground">{order.pickup_date} {order.pickup_time} · {t(`orders.${order.status}`)}</p>
        </div>
      ))}
    </div>
  );
}
