import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getOpsReports } from '@/lib/services/ops.service';
import { firstParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { formatSar } from '@/lib/utils/money';
import type { Locale } from '@/config/site';
import { OpsStatusChart } from '@/components/ops/ops-status-chart';

const PRESETS = ['today', 'week', 'month', '30d', 'custom'] as const;

export default async function AdminReportsPage({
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
  const preset = firstParam(query.preset) || 'month';
  const from = firstParam(query.from);
  const to = firstParam(query.to);
  let data;
  try {
    data = await getOpsReports(preset, from, to);
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const loc = locale as Locale;
  const csvHref = `/api/v1/admin/reports?preset=${preset}&from=${from || ''}&to=${to || ''}&format=csv`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('reports')}</h1>
        <a href={csvHref} className="h-11 px-4 inline-flex items-center rounded-xl border border-gold text-gold">{t('exportCsv')}</a>
      </div>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((item) => (
          <Link key={item} href={`/admin/reports?preset=${item}`} className={`min-h-11 px-3 inline-flex items-center rounded-xl text-sm ${preset === item ? 'bg-gold/15 text-gold' : 'bg-muted'}`}>
            {t(`preset.${item}`)}
          </Link>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="ds-card-admin">{t('revenue')}<br /><strong>{formatSar(data.summary.revenue, loc)}</strong></div>
        <div className="ds-card-admin">{t('rentalAmounts')}<br /><strong>{formatSar(data.summary.rentalRevenue, loc)}</strong></div>
        <div className="ds-card-admin">{t('saleRevenue')}<br /><strong>{formatSar(data.summary.saleRevenue, loc)}</strong></div>
        <div className="ds-card-admin">{t('totalOrders')}<br /><strong>{data.summary.totalOrders}</strong></div>
        <div className="ds-card-admin">{t('deliveryOrders')}<br /><strong>{data.summary.deliveryOrders}</strong></div>
        <div className="ds-card-admin">{t('pickupOrders')}<br /><strong>{data.summary.pickupOrders}</strong></div>
      </div>
      <OpsStatusChart data={Object.entries(data.summary.byStatus || {}).map(([name, value]) => ({ name, value: Number(value) }))} />
      <section className="grid md:grid-cols-2 gap-4">
        <div className="ds-card-admin space-y-2">
          <h2 className="font-semibold">{t('topSale')}</h2>
          {data.topSale.map((row) => (
            <p key={row.productId} className="text-sm">{locale === 'ar' ? row.nameAr : row.nameEn} · {row.quantity} · {formatSar(row.revenue, loc)}</p>
          ))}
        </div>
        <div className="ds-card-admin space-y-2">
          <h2 className="font-semibold">{t('topRental')}</h2>
          {data.topRental.map((row) => (
            <p key={row.productId} className="text-sm">{locale === 'ar' ? row.nameAr : row.nameEn} · {row.quantity} · {formatSar(row.revenue, loc)}</p>
          ))}
        </div>
      </section>
    </div>
  );
}
