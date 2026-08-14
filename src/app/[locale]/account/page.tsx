import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { getCustomerOrders, getCustomerStats } from '@/lib/services/order.service';
import { StatCard } from '@/components/dashboard/stat-card';
import { Link } from '@/i18n/routing';
import { Package, Calendar, RotateCcw, ClipboardList } from 'lucide-react';

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  const t = await getTranslations('account');
  const stats = await getCustomerStats(profile.id);
  const orders = await getCustomerOrders(profile.id);
  const ready = orders.filter((order) => order.status === 'ready_for_pickup');
  const due = orders.filter((order) => order.status === 'on_rent' || order.status === 'awaiting_return');

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('overview')}</h1>
      {ready.length > 0 && (
        <p className="mb-4 rounded-2xl border border-gold/30 bg-gold/5 px-4 py-3 text-gold">{t('readyNotice')} · {ready[0].order_number}</p>
      )}
      {due.length > 0 && (
        <p className="mb-4 rounded-2xl border border-warning/30 bg-warning/5 px-4 py-3">{t('returnNotice')}</p>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title={t('orders')} value={stats.totalOrders} icon={ClipboardList} />
        <StatCard title={t('pickups')} value={stats.upcomingPickups} icon={Calendar} />
        <StatCard title={t('rentals')} value={stats.activeRentals} icon={Package} />
        <StatCard title={t('returns')} value={stats.returnsDue} icon={RotateCcw} />
      </div>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {orders.slice(0, 5).map((order) => (
          <Link key={order.id} href={`/account/orders/${order.order_number}`} className="flex justify-between p-4 hover:bg-muted/40">
            <div>
              <p className="font-medium">{order.order_number}</p>
              <p className="text-xs text-muted-foreground">{order.pickup_date} · {order.order_type}</p>
            </div>
            <span className="text-xs text-gold">{order.status}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
