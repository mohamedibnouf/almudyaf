import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { StatCard } from '@/components/dashboard/stat-card';
import { OpsEmpty } from '@/components/ops/ops-empty';
import { OpsStatusChart } from '@/components/ops/ops-status-chart';
import { getOpsDashboard } from '@/lib/services/ops.service';
import { firstParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { formatSar } from '@/lib/utils/money';
import type { Locale } from '@/config/site';
import { ClipboardList, Package, Truck, Wallet, AlertTriangle, MapPin } from 'lucide-react';

const PRESETS = ['today', 'week', 'month', '30d', 'custom'] as const;

export default async function AdminHomePage({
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
    data = await getOpsDashboard(preset, from, to);
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const loc = locale as Locale;
  const summary = data.summary;
  const chart = Object.entries(summary.byStatus || {}).map(([name, value]) => ({ name, value: Number(value) }));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('home')}</h1>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((item) => (
            <Link
              key={item}
              href={item === 'custom' ? '/admin?preset=custom' : `/admin?preset=${item}`}
              className={`min-h-11 px-3 inline-flex items-center rounded-xl text-sm ${preset === item ? 'bg-gold/15 text-gold' : 'bg-muted text-muted-foreground'}`}
            >
              {t(`preset.${item}`)}
            </Link>
          ))}
        </div>
      </div>
      {preset === 'custom' && (
        <form className="flex flex-wrap gap-2 items-end">
          <input type="hidden" name="preset" value="custom" />
          <label className="text-sm">{t('from')}
            <input type="date" name="from" defaultValue={from} className="mt-1 h-11 rounded-xl border border-border px-3" />
          </label>
          <label className="text-sm">{t('to')}
            <input type="date" name="to" defaultValue={to} className="mt-1 h-11 rounded-xl border border-border px-3" />
          </label>
          <button type="submit" className="h-11 px-4 rounded-xl bg-gold text-charcoal">{t('apply')}</button>
        </form>
      )}
      {summary.totalOrders === 0 ? (
        <OpsEmpty message={t('emptyOrders')} />
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title={t('totalOrders')} value={summary.totalOrders} icon={ClipboardList} />
            <StatCard title={t('saleOrders')} value={summary.saleOrders} icon={Package} />
            <StatCard title={t('rentalOrders')} value={summary.rentalOrders} icon={Truck} />
            <StatCard title={t('newOrders')} value={summary.newOrders} icon={ClipboardList} />
            <StatCard title={t('preparing')} value={summary.preparing} icon={ClipboardList} />
            <StatCard title={t('ready')} value={summary.ready} icon={Package} />
            <StatCard title={t('deliveryOrders')} value={summary.deliveryOrders} icon={Truck} />
            <StatCard title={t('pickupOrders')} value={summary.pickupOrders} icon={MapPin} />
            <StatCard title={t('completed')} value={summary.completed} icon={Package} />
            <StatCard title={t('cancelled')} value={summary.cancelled} icon={ClipboardList} />
            <StatCard title={t('revenue')} value={formatSar(summary.revenue, loc)} icon={Wallet} />
            <StatCard title={t('rentalAmounts')} value={formatSar(summary.rentalRevenue, loc)} icon={Wallet} />
            <StatCard title={t('deposit')} value={formatSar(summary.deposit, loc)} icon={Wallet} />
            <StatCard title={t('lowStock')} value={data.lowStock} icon={AlertTriangle} />
            <StatCard title={t('activeReservations')} value={data.activeReservations} icon={Truck} />
            <StatCard title={t('unassignedTasks')} value={data.unassignedTasks} icon={Truck} />
          </div>
          <OpsStatusChart data={chart} />
        </>
      )}
    </div>
  );
}
