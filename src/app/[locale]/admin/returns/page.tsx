import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listReturnsDue } from '@/lib/services/order.service';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';
import { ReturnAdminForm } from '@/components/admin/return-admin-form';

export default async function AdminReturnsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const orders = await listReturnsDue();
  const today = '2026-08-14';

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'الإرجاعات' : 'Returns'}</h1>
      <ReturnAdminForm />
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {orders.map((order) => {
          const overdue = Boolean(order.return_date && order.return_date < today);
          return (
            <Link key={order.id} href={`/admin/orders/${order.order_number}`} className={cn('block p-4', overdue && 'bg-error/5')}>
              <p className="font-medium">{order.order_number} · {order.customer_name}</p>
              <p className="text-xs text-muted-foreground">{order.return_date} {overdue ? (locale === 'ar' ? 'متأخر' : 'overdue') : ''}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
