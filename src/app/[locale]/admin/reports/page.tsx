import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { getAdminStats, listAdminOrders } from '@/lib/services/order.service';
import { formatSar } from '@/lib/commerce/pricing';

export default async function AdminReportsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const stats = await getAdminStats();
  const { data } = await listAdminOrders();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'التقارير' : 'Reports'}</h1>
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">{locale === 'ar' ? 'إيراد التأجير' : 'Rental revenue'}</p>
          <p className="text-2xl font-bold">{formatSar(stats.rentalRevenue, locale)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">{locale === 'ar' ? 'إيراد الشراء' : 'Purchase revenue'}</p>
          <p className="text-2xl font-bold">{formatSar(stats.purchaseRevenue, locale)}</p>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {data.map((order) => (
          <div key={order.id} className="p-4 flex justify-between text-sm">
            <span>{order.order_number}</span>
            <span>{formatSar(order.total, locale)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
