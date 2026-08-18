import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { searchOpsOrders, getOpsBranches } from '@/lib/services/ops.service';
import { firstParam, numberParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty, OpsPager } from '@/components/ops/ops-empty';
import { formatSar } from '@/lib/utils/money';
import type { FulfillmentMethod, OfferingType, OrderStatus } from '@/types/database';
import type { Locale } from '@/config/site';
import { Badge } from '@/components/ui/badge';
import { orderStatusTone } from '@/lib/ui/status-tone';

export default async function AdminOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations();
  const page = numberParam(query.page);
  const type = firstParam(query.type) as OfferingType | undefined;
  const status = firstParam(query.status) as OrderStatus | undefined;
  const fulfillment = firstParam(query.fulfillment) as FulfillmentMethod | undefined;
  const branchId = firstParam(query.branch);
  const q = firstParam(query.q);
  const from = firstParam(query.from);
  const to = firstParam(query.to);
  let result;
  let branches;
  try {
    [result, branches] = await Promise.all([
      searchOpsOrders({
        query: q,
        orderType: type === 'sale' || type === 'rental' ? type : undefined,
        status,
        fulfillmentMethod: fulfillment === 'delivery' || fulfillment === 'pickup' ? fulfillment : undefined,
        branchId,
        from,
        to,
        page,
        pageSize: 20,
      }),
      getOpsBranches(),
    ]);
  } catch (error) {
    handleOpsPageError(error, locale);
  }

  const qs = (pageNum: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (type) params.set('type', type);
    if (status) params.set('status', status);
    if (fulfillment) params.set('fulfillment', fulfillment);
    if (branchId) params.set('branch', branchId);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    params.set('page', String(pageNum));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('admin.orders')}</h1>
      <form className="grid md:grid-cols-4 gap-3 ds-card-admin p-4">
        <input name="q" defaultValue={q} placeholder={t('admin.searchOrders')} className="h-11 rounded-xl border border-border px-3" />
        <select name="type" defaultValue={type || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('admin.all')}</option>
          <option value="sale">{t('admin.sale')}</option>
          <option value="rental">{t('admin.rental')}</option>
        </select>
        <select name="fulfillment" defaultValue={fulfillment || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('admin.all')}</option>
          <option value="delivery">{t('admin.delivery')}</option>
          <option value="pickup">{t('admin.pickup')}</option>
        </select>
        <select name="branch" defaultValue={branchId || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('admin.branches')}</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>{locale === 'ar' ? branch.name_ar : branch.name_en || branch.name_ar}</option>
          ))}
        </select>
        <input type="date" name="from" defaultValue={from} className="h-11 rounded-xl border border-border px-3" />
        <input type="date" name="to" defaultValue={to} className="h-11 rounded-xl border border-border px-3" />
        <input name="status" defaultValue={status || ''} placeholder={t('admin.status')} className="h-11 rounded-xl border border-border px-3" />
        <button type="submit" className="h-11 rounded-xl bg-gold text-charcoal">{t('admin.apply')}</button>
      </form>
      {result.items.length === 0 ? (
        <OpsEmpty message={t('admin.emptyOrders')} />
      ) : (
        <div className="space-y-3">
          {result.items.map((order) => (
            <div key={order.id} className="p-4 rounded-2xl border border-border bg-card flex flex-wrap justify-between gap-3">
              <div>
                <Link href={`/admin/orders/${order.id}`} className="font-medium text-gold">{order.order_number}</Link>
                <p className="text-sm text-muted-foreground">{order.customer_name} · {order.customer_phone}</p>
              </div>
              <div className="text-end space-y-1">
                <Badge tone={orderStatusTone(order.status)}>{t(`orders.${order.status}`)}</Badge>
                <p>{formatSar(order.total, locale as Locale)}</p>
              </div>
            </div>
          ))}
          <OpsPager page={result.page} pageSize={result.pageSize} total={result.total} href={qs} />
        </div>
      )}
    </div>
  );
}
