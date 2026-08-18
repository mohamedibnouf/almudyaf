import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProfile } from '@/lib/auth/session';
import { getCustomerOrders } from '@/lib/services/order.service';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { AccountOrderCard } from '@/components/account/order-card';

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const profile = await getProfile();
  const orders = profile ? await getCustomerOrders(profile.id) : [];
  const ready = orders.filter((o) => o.status === 'ready_for_pickup');
  const due = orders.filter((o) => o.status === 'active_rental' || o.status === 'return_due');

  return (
    <div className="space-y-8">
      <div>
        <p className="ds-caption text-gold-dark mb-2">{t('account.welcome')}</p>
        <h1 className="ds-h2">{t('account.overview')}</h1>
      </div>
      {ready[0] && (
        <div className="p-5 ds-card bg-success/10 border-success/25">
          <p className="font-semibold">{t('orders.ready')}</p>
          <p className="text-sm mt-1">{ready[0].order_number} · {ready[0].pickup_date} {ready[0].pickup_time}</p>
        </div>
      )}
      {due[0] && (
        <div className="p-5 ds-card bg-warning/10 border-warning/25">
          <p className="font-semibold">{t('orders.dueReturn')}</p>
          <p className="text-sm mt-1">{due[0].order_number} · {due[0].return_date}</p>
        </div>
      )}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t('account.orders')}</h2>
          <Link href="/account/orders" className="text-sm text-gold-dark min-h-11 inline-flex items-center">
            {t('account.viewOrder')}
          </Link>
        </div>
        {orders.length === 0 ? (
          <div className="ds-card p-8 text-center">
            <p className="text-muted-foreground mb-4">{t('account.emptyOrders')}</p>
            <Link href="/sale"><Button>{t('account.shopNow')}</Button></Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 5).map((order) => (
              <AccountOrderCard key={order.id} order={order} locale={locale} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
