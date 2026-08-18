import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProfile } from '@/lib/auth/session';
import { getCustomerOrders } from '@/lib/services/order.service';

export default async function AccountReturnsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const profile = await getProfile();
  const orders = (profile ? await getCustomerOrders(profile.id) : []).filter((o) =>
    ['active_rental', 'return_due', 'returned'].includes(o.status)
  );
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('account.returns')}</h1>
      {orders.length === 0 ? (
        <p className="text-muted-foreground py-10">{t('account.emptyOrders')}</p>
      ) : (
        orders.map((order) => (
        <div key={order.id} className="p-4 rounded-2xl border border-border bg-card">
          <p className="font-medium">{order.order_number}</p>
          <p className="text-sm text-muted-foreground">{t('orders.return')}: {order.return_date} · {t(`orders.${order.status}`)}</p>
        </div>
        ))
      )}
    </div>
  );
}
