import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getOpsCustomer } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { updateOpsCustomerStatus } from '@/lib/actions/ops-actions';
import { formatSar } from '@/lib/utils/money';
import type { Locale } from '@/config/site';

export default async function AdminCustomerDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  let data;
  try {
    data = await getOpsCustomer(id);
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const rentals = data.orders.items.filter((order) => order.order_type === 'rental');

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">{data.profile.full_name}</h1>
      <div className="ds-card-admin space-y-1 text-sm">
        <p>{t('phone')}: {data.profile.phone}</p>
        {data.profile.email && <p>{t('email')}: {data.profile.email}</p>}
        <p>{t('status')}: {data.profile.status}</p>
      </div>
      <form action={async (formData) => {
        'use server';
        await updateOpsCustomerStatus(id, String(formData.get('status')) as 'active' | 'inactive' | 'suspended');
      }} className="flex gap-2">
        <select name="status" defaultValue={data.profile.status} className="h-11 rounded-xl border border-border px-3">
          <option value="active">{t('active')}</option>
          <option value="inactive">{t('inactive')}</option>
          <option value="suspended">{t('suspended')}</option>
        </select>
        <button type="submit" className="h-11 px-4 rounded-xl bg-gold text-charcoal">{t('save')}</button>
      </form>
      <section className="space-y-2">
        <h2 className="font-semibold">{t('orders')}</h2>
        {data.orders.items.map((order) => (
          <Link key={order.id} href={`/admin/orders/${order.id}`} className="block p-3 rounded-xl border border-border">
            {order.order_number} · {formatSar(order.total, locale as Locale)}
          </Link>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">{t('rentals')}</h2>
        {rentals.map((order) => (
          <Link key={order.id} href={`/admin/orders/${order.id}`} className="block p-3 rounded-xl border border-border">
            {order.order_number} · {order.return_date}
          </Link>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">{t('addresses')}</h2>
        {data.addresses.map((address) => (
          <p key={address.id} className="text-sm text-muted-foreground">
            {[address.city, address.district, address.street].filter(Boolean).join(' · ')}
          </p>
        ))}
      </section>
    </div>
  );
}
