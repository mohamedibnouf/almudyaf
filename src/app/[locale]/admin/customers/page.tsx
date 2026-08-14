import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminCustomers } from '@/lib/services/order.service';
import { AdminUserActions } from '@/components/admin/user-actions';

export default async function AdminCustomersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const customers = await listAdminCustomers();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'العملاء' : 'Customers'}</h1>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {customers.map((customer) => (
          <div key={customer.id} className="p-4 flex justify-between">
            <div>
              <p className="font-medium">{customer.full_name}</p>
              <p className="text-xs text-muted-foreground">{customer.phone} · {customer.role}</p>
            </div>
            <AdminUserActions id={customer.id} status={customer.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
