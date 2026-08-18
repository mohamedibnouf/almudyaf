import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProfile } from '@/lib/auth/session';
import { getCustomerOrders } from '@/lib/services/order.service';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { AccountOrderCard } from '@/components/account/order-card';

export default async function AccountSaleOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const profile = await getProfile();
  const orders = (profile ? await getCustomerOrders(profile.id) : []).filter((o) => o.order_type === 'sale');

  return (
    <div className="space-y-6">
      <h1 className="ds-h2">{t('account.saleOrders')}</h1>
      {orders.length === 0 ? (
        <div className="ds-card p-8 text-center">
          <p className="text-muted-foreground mb-4">{t('account.emptyOrders')}</p>
          <Link href="/sale"><Button>{t('account.shopNow')}</Button></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <AccountOrderCard key={order.id} order={order} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
