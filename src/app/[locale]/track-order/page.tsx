'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { lookupOrder } from '@/lib/actions/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { OrderTimeline } from '@/components/orders/order-timeline';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { formatSar } from '@/lib/commerce/pricing';
import { siteConfig } from '@/config/site';
import { generateOrderWhatsAppMessage, generateWhatsAppShareUrl } from '@/lib/utils/whatsapp';
import type { Order } from '@/types/database';

export default function TrackOrderPage() {
  const t = useTranslations('track');
  const ts = useTranslations('status');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (formData: FormData) => {
    setLoading(true);
    setError(null);
    const result = await lookupOrder(formData);
    setLoading(false);
    if (result.error || !result.data) {
      setOrder(null);
      setError(t('notFound'));
      return;
    }
    setOrder(result.data as Order);
  };

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-12 max-w-xl">
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground mb-8">{t('subtitle')}</p>
        <form action={onSubmit} className="rounded-3xl border border-border bg-card p-5 space-y-4 mb-8">
          <Input name="orderNumber" label={t('orderNumber')} defaultValue="ALM-2026-000124" dir="ltr" />
          <Input name="phone" label={t('phone')} defaultValue="0544441752" dir="ltr" />
          <Button type="submit" className="w-full" loading={loading}>{t('lookup')}</Button>
          {error && <p className="text-sm text-error">{error}</p>}
        </form>
        {order && (
          <div className="rounded-3xl border border-border bg-card p-6 space-y-4">
            <p className="text-xl font-semibold text-gold">{order.order_number}</p>
            <p>{ts(order.status)}</p>
            <p className="text-sm text-muted-foreground">
              {siteConfig.pickup.branch_ar} · {order.pickup_date} · {order.pickup_time}
            </p>
            <p className="font-medium">{formatSar(order.total, 'ar')}</p>
            {order.status === 'ready_for_pickup' && (
              <p className="rounded-2xl bg-gold/10 border border-gold/20 p-3 text-sm">
                طلبك {order.order_number} جاهز للاستلام. يمكنك الحضور إلى الفرع في الموعد المحدد.
              </p>
            )}
            <OrderTimeline status={order.status} orderType={order.order_type} />
            <a
              href={generateWhatsAppShareUrl(generateOrderWhatsAppMessage({
                orderNumber: order.order_number,
                customerName: order.customer_name,
                status: order.status,
              }))}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-gold hover:underline text-sm"
            >
              {t('whatsapp')}
            </a>
          </div>
        )}
      </div>
    </MarketingShell>
  );
}
