import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Package, ClipboardList, CalendarCheck, RotateCcw, Banknote, Warehouse } from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { requireAdmin } from '@/lib/auth/guards';
import { getAdminStats, listAdminOrders } from '@/lib/services/order.service';
import { AnalyticsChart } from '@/components/dashboard/analytics-chart';
import { formatSar } from '@/lib/commerce/pricing';

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const [stats, orders] = await Promise.all([getAdminStats(), listAdminOrders()]);

  const byDate = orders.data.reduce<Record<string, number>>((acc, order) => {
    const day = order.created_at.slice(0, 10);
    acc[day] = (acc[day] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('dashboard')}</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title={t('ordersToday')} value={stats.ordersToday} icon={ClipboardList} />
        <StatCard title={t('pending')} value={stats.pendingOrders} icon={Package} />
        <StatCard title={t('ready')} value={stats.readyForPickup} icon={CalendarCheck} />
        <StatCard title={t('activeRentals')} value={stats.activeRentals} icon={RotateCcw} />
        <StatCard title={t('revenue')} value={formatSar(stats.totalRevenue, locale)} icon={Banknote} />
        <StatCard title={t('rentalRevenue')} value={formatSar(stats.rentalRevenue, locale)} icon={Banknote} />
        <StatCard title={t('purchaseRevenue')} value={formatSar(stats.purchaseRevenue, locale)} icon={Banknote} />
        <StatCard title={t('lowStock')} value={stats.lowStock} icon={Warehouse} />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-3">{locale === 'ar' ? 'الطلبات عبر الوقت' : 'Orders over time'}</h2>
          <AnalyticsChart
            series={Object.entries(byDate).map(([name, value]) => ({ name, value }))}
          />
        </div>
        <div>
          <h2 className="font-semibold mb-3">{locale === 'ar' ? 'تأجير مقابل شراء' : 'Rental vs purchase'}</h2>
          <AnalyticsChart
            series={[
              { name: locale === 'ar' ? 'تأجير' : 'Rental', value: stats.rentalOrders },
              { name: locale === 'ar' ? 'شراء' : 'Purchase', value: stats.purchaseOrders },
              { name: locale === 'ar' ? 'معلق' : 'Pending', value: stats.pendingOrders },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
