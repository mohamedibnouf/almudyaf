'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { lookupOrder } from '@/lib/actions/actions';
import type { Branch, Order } from '@/types/database';
import { OrderTimeline } from '@/components/orders/order-timeline';
import { customerVisibleTimeline } from '@/lib/domain/orders/status';
import { formatSar } from '@/lib/utils/money';
import type { Locale } from '@/config/site';
import { ListSkeleton } from '@/components/catalog/skeletons';
import { Link } from '@/i18n/routing';

export function TrackOrderForm({ initialOrder }: { initialOrder?: string }) {
  const t = useTranslations('orders');
  const te = useTranslations('errors');
  const tc = useTranslations('checkout');
  const locale = useLocale() as Locale;
  const [orderNumber, setOrderNumber] = useState(initialOrder || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!order?.branch_id) return;
    let cancelled = false;
    fetch('/api/v1/branches')
      .then((response) => response.json())
      .then((data: { items?: Branch[] }) => {
        if (!cancelled) setBranches(data.items || []);
      })
      .catch(() => {
        if (!cancelled) setBranches([]);
      });
    return () => {
      cancelled = true;
    };
  }, [order?.branch_id]);

  const branch = order?.branch_id ? branches.find((item) => item.id === order.branch_id) : undefined;
  const branchName = (locale === 'ar' ? branch?.name_ar : branch?.name_en) || branch?.name_ar || '';

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await lookupOrder(orderNumber, phone);
      if (result.error || !result.order) {
        setOrder(null);
        setError('notFound');
        return;
      }
      setOrder(result.order);
    } catch {
      setError('networkFailure');
    } finally {
      setLoading(false);
    }
  }

  const flow = order ? customerVisibleTimeline(order.order_type, order.fulfillment_method) : [];

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={onSubmit} className="space-y-4 p-6 rounded-2xl border border-border bg-card mb-8">
        <Input label={t('orderNumber')} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} required />
        <Input label={t('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" required />
        <Button type="submit" className="w-full" loading={loading}>{t('track')}</Button>
        {error && <p className="text-sm text-error">{error === 'notFound' ? t('notFound') : te('networkFailure')}</p>}
      </form>
      {loading && !order && <ListSkeleton rows={3} />}
      {order && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-card">
            <p className="text-sm text-muted-foreground">{t('orderNumber')}</p>
            <p className="text-2xl font-bold mb-4">{order.order_number}</p>
            <div className="grid sm:grid-cols-2 gap-2 text-sm">
              <p>{t('status')}: {t(order.status)}</p>
              <p>{t('type')}: {t(order.order_type)}</p>
              <p>{t('date')}: {order.created_at.slice(0, 10)}</p>
              <p>{tc('fulfillment')}: {tc(order.fulfillment_method)}</p>
              {order.fulfillment_method === 'pickup' && (
                <p>
                  {t('pickup')}: {branchName ? `${branchName} · ` : ''}{order.pickup_date} {order.pickup_time}
                </p>
              )}
              {order.return_date && <p>{t('return')}: {order.return_date}</p>}
              <p>{tc('total')}: {formatSar(order.total, locale)}</p>
            </div>
          </div>
          <div className="p-6 rounded-2xl border border-border bg-card">
            <OrderTimeline statuses={flow} current={order.status} />
          </div>
          <Link href={`/account/orders/${order.id}`}>
            <Button variant="outline" className="w-full">{t('details')}</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
