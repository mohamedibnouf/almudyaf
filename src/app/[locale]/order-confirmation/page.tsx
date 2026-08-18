import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { orderStatusTone } from '@/lib/ui/status-tone';
import { Link } from '@/i18n/routing';
import { getOrderByNumber } from '@/lib/services/order.service';
import { getActiveBranches } from '@/lib/services/branch.service';
import { getDeliveryAddress } from '@/lib/services/address.service';
import { formatSar } from '@/lib/utils/money';
import type { Locale } from '@/config/site';

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const { locale } = await params;
  const { order: orderNumber } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();
  const loc = locale as Locale;
  const order = orderNumber ? await getOrderByNumber(orderNumber) : null;
  const branches = order?.branch_id ? await getActiveBranches() : [];
  const branch = branches.find((item) => item.id === order?.branch_id);
  const address = order?.delivery_address_id ? await getDeliveryAddress(order.delivery_address_id) : null;

  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-16 max-w-3xl">
        <div className="text-center mb-10">
          <h1 className="ds-h1 mb-3">{t('checkout.successTitle')}</h1>
          <p className="text-muted-foreground">{t('checkout.successDesc')}</p>
        </div>
        {order ? (
          <div className="ds-card p-6 md:p-8 space-y-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">{t('orders.orderNumber')}</p>
                <p className="text-2xl font-bold">{order.order_number}</p>
              </div>
              <Badge tone={orderStatusTone(order.status)} className="self-start text-sm px-3 py-1">
                {t(`orders.${order.status}`)}
              </Badge>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <p>{t('orders.type')}: {t(`orders.${order.order_type}`)}</p>
              <p>{t('orders.date')}: {order.created_at.slice(0, 10)}</p>
              <p>{t('checkout.fulfillment')}: {t(`checkout.${order.fulfillment_method}`)}</p>
              {order.fulfillment_method === 'pickup' && (
                <p>
                  {t('checkout.pickup')}: {locale === 'ar' ? branch?.name_ar : branch?.name_en || branch?.name_ar} · {order.pickup_date} {order.pickup_time}
                </p>
              )}
              {order.fulfillment_method === 'delivery' && address && (
                <p>
                  {t('checkout.delivery')}: {[address.city, address.district, address.street, address.building_number].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
            <ul className="divide-y divide-border border-y border-border">
              {order.items?.map((item) => (
                <li key={item.id} className="py-3 flex justify-between gap-4 text-sm">
                  <span>{locale === 'ar' ? item.product?.name_ar : item.product?.name_en} × {item.quantity}</span>
                  <span>{formatSar(item.subtotal, loc)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-2 text-sm">
              <p className="flex justify-between"><span>{t('checkout.subtotal')}</span><span>{formatSar(order.subtotal, loc)}</span></p>
              <p className="flex justify-between"><span>{t('checkout.discount')}</span><span>{formatSar(order.discount, loc)}</span></p>
              <p className="flex justify-between"><span>{t('checkout.vat')}</span><span>{formatSar(order.vat, loc)}</span></p>
              <p className="flex justify-between"><span>{t('checkout.deliveryFee')}</span><span>{formatSar(order.delivery_fee, loc)}</span></p>
              {order.order_type === 'rental' && (
                <p className="flex justify-between"><span>{t('checkout.deposit')}</span><span>{formatSar(order.deposit, loc)}</span></p>
              )}
              <p className="flex justify-between font-bold text-base border-t border-border pt-3">
                <span>{t('checkout.total')}</span><span>{formatSar(order.total, loc)}</span>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link href={`/track-order?order=${order.order_number}`} className="flex-1">
                <Button className="w-full">{t('nav.track')}</Button>
              </Link>
              <Link href="/sale" className="flex-1">
                <Button variant="outline" className="w-full">{t('checkout.continueShopping')}</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center">
            {orderNumber && <p className="text-2xl font-bold text-gold mb-8">{orderNumber}</p>}
            <Link href="/account/orders"><Button>{t('account.orders')}</Button></Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
