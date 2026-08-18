import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getOpsCustomers } from '@/lib/services/ops.service';
import { firstParam, numberParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty, OpsPager } from '@/components/ops/ops-empty';

export default async function AdminCustomersPage({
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
  const q = firstParam(query.q);
  const page = numberParam(query.page);
  let result;
  try {
    result = await getOpsCustomers(q, page);
  } catch (error) {
    handleOpsPageError(error, locale);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('customers')}</h1>
      <form className="flex gap-3">
        <input name="q" defaultValue={q} placeholder={t('search')} className="h-11 flex-1 rounded-xl border border-border px-3" />
        <button type="submit" className="h-11 px-4 rounded-xl bg-gold text-charcoal">{t('apply')}</button>
      </form>
      {result.items.length === 0 ? (
        <OpsEmpty message={t('emptyCustomers')} />
      ) : (
        <div className="space-y-3">
          {result.items.map((customer) => (
            <Link key={customer.id} href={`/admin/customers/${customer.id}`} className="block p-4 rounded-2xl border border-border bg-card">
              {customer.full_name} · {customer.phone} · {customer.status}
            </Link>
          ))}
          <OpsPager page={result.page} pageSize={result.pageSize} total={result.total} href={(p) => `/admin/customers?q=${q || ''}&page=${p}`} />
        </div>
      )}
    </div>
  );
}
