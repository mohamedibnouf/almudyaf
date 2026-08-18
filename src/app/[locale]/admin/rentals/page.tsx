import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getOpsRentals, getOpsBranches } from '@/lib/services/ops.service';
import { firstParam, numberParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty, OpsPager } from '@/components/ops/ops-empty';
import type { FulfillmentMethod, OrderStatus } from '@/types/database';
import { formatSar } from '@/lib/utils/money';
import type { Locale } from '@/config/site';

export default async function AdminRentalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations('admin');
  const page = numberParam(query.page);
  let result;
  let branches;
  try {
    [result, branches] = await Promise.all([
      getOpsRentals({
        query: firstParam(query.q),
        status: firstParam(query.status) as OrderStatus | undefined,
        fulfillmentMethod: firstParam(query.fulfillment) as FulfillmentMethod | undefined,
        branchId: firstParam(query.branch),
        from: firstParam(query.from),
        to: firstParam(query.to),
        page,
        pageSize: 20,
      }),
      getOpsBranches(),
    ]);
  } catch (error) {
    handleOpsPageError(error, locale);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('rentals')}</h1>
      <form className="grid md:grid-cols-3 gap-3 ds-card-admin p-4">
        <input name="q" defaultValue={firstParam(query.q)} placeholder={t('search')} className="h-11 rounded-xl border border-border px-3" />
        <select name="branch" defaultValue={firstParam(query.branch) || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('branches')}</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>{locale === 'ar' ? branch.name_ar : branch.name_en || branch.name_ar}</option>
          ))}
        </select>
        <button type="submit" className="h-11 rounded-xl bg-gold text-charcoal">{t('apply')}</button>
      </form>
      {result.items.length === 0 ? (
        <OpsEmpty message={t('emptyRentals')} />
      ) : (
        <div className="space-y-3">
          {result.items.map((order) => (
            <Link key={order.id} href={`/admin/orders/${order.id}`} className="block p-4 rounded-2xl border border-border bg-card">
              <p className="font-medium">{order.order_number} · {order.customer_name}</p>
              <p className="text-sm text-muted-foreground">
                {order.items?.find((item) => item.rental_start_date)?.rental_start_date} → {order.return_date} · {formatSar(order.deposit, locale as Locale)}
              </p>
            </Link>
          ))}
          <OpsPager page={result.page} pageSize={result.pageSize} total={result.total} href={(p) => `/admin/rentals?page=${p}`} />
        </div>
      )}
    </div>
  );
}
