import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getCustomerOrder, getOrderHistory } from '@/lib/services/order.service';
import { OrderTimeline } from '@/components/orders/order-timeline';
import { customerVisibleTimeline } from '@/lib/domain/orders/status';
import { getActiveBranches } from '@/lib/services/branch.service';
import { getDeliveryAddress } from '@/lib/services/address.service';
import { formatSar } from '@/lib/utils/money';
import { DomainError } from '@/lib/domain/errors';
import type { Locale } from '@/config/site';
import { Link } from '@/i18n/routing';

export default async function AccountOrderDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  let order;
  try {
    order = await getCustomerOrder(id);
  } catch (error) {
    if (error instanceof DomainError && (error.code === 'notFound' || error.code === 'forbidden')) notFound();
    throw error;
  }
  const history = await getOrderHistory(order.id);
  const flow = customerVisibleTimeline(order.order_type, order.fulfillment_method);
  const branches = order.branch_id ? await getActiveBranches() : [];
  const branch = branches.find((item) => item.id === order.branch_id);
  const address = order.delivery_address_id ? await getDeliveryAddress(order.delivery_address_id) : null;
  const loc = locale as Locale;

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">{order.order_number}</h1>
      <div className="p-6 rounded-2xl border border-border bg-card space-y-2 text-sm">
        <p>{t('orders.status')}: {t(`orders.${order.status}`)}</p>
        <p>{t('orders.type')}: {t(`orders.${order.order_type}`)}</p>
        <p>{t('checkout.fulfillment')}: {t(`checkout.${order.fulfillment_method}`)}</p>
        {order.fulfillment_method === 'pickup' && (
          <p>{t('orders.pickup')}: {locale === 'ar' ? branch?.name_ar : branch?.name_en} · {order.pickup_date} {order.pickup_time}</p>
        )}
        {order.fulfillment_method === 'delivery' && address && (
          <p>{t('checkout.delivery')}: {[address.city, address.district, address.street].filter(Boolean).join(' · ')}</p>
        )}
        {order.return_date && <p>{t('orders.return')}: {order.return_date}</p>}
      </div>
      <ul className="rounded-2xl border border-border bg-card divide-y divide-border">
        {order.items?.map((item) => (
          <li key={item.id} className="p-4 flex justify-between">
            <span>{locale === 'ar' ? item.product?.name_ar : item.product?.name_en} × {item.quantity}</span>
            <span>{formatSar(item.subtotal, loc)}</span>
          </li>
        ))}
      </ul>
      <div className="rounded-2xl border border-border bg-card p-6 space-y-2 text-sm">
        <p className="flex justify-between"><span>{t('checkout.subtotal')}</span><span>{formatSar(order.subtotal, loc)}</span></p>
        <p className="flex justify-between"><span>{t('checkout.vat')}</span><span>{formatSar(order.vat, loc)}</span></p>
        <p className="flex justify-between"><span>{t('checkout.deliveryFee')}</span><span>{formatSar(order.delivery_fee, loc)}</span></p>
        {order.order_type === 'rental' && (
          <p className="flex justify-between"><span>{t('checkout.deposit')}</span><span>{formatSar(order.deposit, loc)}</span></p>
        )}
        <p className="flex justify-between font-bold"><span>{t('checkout.total')}</span><span>{formatSar(order.total, loc)}</span></p>
      </div>
      <OrderTimeline statuses={flow} current={order.status} />
      <Link href={`/track-order?order=${order.order_number}`} className="text-gold text-sm">{t('nav.track')}</Link>
      <div className="text-xs text-muted-foreground space-y-1">
        {history.map((h) => (
          <p key={h.id}>{h.created_at.slice(0, 16)} · {t(`orders.${h.status}`)}</p>
        ))}
      </div>
    </div>
  );
}
