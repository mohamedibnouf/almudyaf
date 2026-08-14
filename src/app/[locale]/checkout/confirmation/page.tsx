import { setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { getOrderByNumber } from '@/lib/services/order.service';
import { OrderTimeline } from '@/components/orders/order-timeline';
import { siteConfig } from '@/config/site';
import { generateOrderWhatsAppMessage, generateWhatsAppShareUrl } from '@/lib/utils/whatsapp';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const { locale } = await params;
  const { order: orderNumber } = await searchParams;
  setRequestLocale(locale);
  const order = orderNumber ? await getOrderByNumber(orderNumber) : null;
  const message = order
    ? generateOrderWhatsAppMessage({
        orderNumber: order.order_number,
        customerName: order.customer_name,
        status: order.status,
        locale: locale === 'en' ? 'en' : 'ar',
      })
    : locale === 'ar' ? 'استفسار عن طلب' : 'Order enquiry';
  const wa = generateWhatsAppShareUrl(message);

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center space-y-6">
        <h1 className="text-3xl font-bold">{locale === 'ar' ? 'تم استلام طلبك' : 'Order received'}</h1>
        {order ? (
          <>
            <p className="text-2xl font-semibold text-gold">{order.order_number}</p>
            <p className="text-muted-foreground">
              {locale === 'ar'
                ? `يمكنك الحضور إلى ${siteConfig.pickup.branch_ar} في ${order.pickup_date} الساعة ${order.pickup_time}.`
                : `Pick up at ${siteConfig.pickup.branch_en} on ${order.pickup_date} at ${order.pickup_time}.`}
            </p>
            <OrderTimeline status={order.status} orderType={order.order_type} />
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href={wa} target="_blank" rel="noreferrer"><Button variant="outline">{locale === 'ar' ? 'تواصل معنا عبر واتساب' : 'WhatsApp'}</Button></a>
              <Link href={`/track-order?order=${order.order_number}`}><Button>{locale === 'ar' ? 'تتبع الطلب' : 'Track order'}</Button></Link>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground">{locale === 'ar' ? 'لا يوجد رقم طلب.' : 'No order number.'}</p>
        )}
      </div>
    </MarketingShell>
  );
}
