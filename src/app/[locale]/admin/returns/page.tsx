import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getOpsReturns } from '@/lib/services/ops.service';
import { numberParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty, OpsPager } from '@/components/ops/ops-empty';
import { ProcessReturnButton } from '@/components/ops/return-actions';

export default async function AdminReturnsPage({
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
  try {
    result = await getOpsReturns(page);
  } catch (error) {
    handleOpsPageError(error, locale);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('returns')}</h1>
      {result.items.length === 0 ? (
        <OpsEmpty message={t('emptyReturns')} />
      ) : (
        <div className="space-y-3">
          {result.items.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl border border-border bg-card flex flex-wrap justify-between gap-3">
              <div>
                <Link href={`/admin/orders/${item.order_id}`} className="font-medium text-gold">{item.order_id}</Link>
                <p className="text-sm text-muted-foreground">{item.status} · {item.condition} · {item.returned_at || t('pendingReturn')}</p>
              </div>
              {item.status === 'pending' && <ProcessReturnButton returnId={item.id} orderId={item.order_id} />}
            </div>
          ))}
          <OpsPager page={result.page} pageSize={result.pageSize} total={result.total} href={(p) => `/admin/returns?page=${p}`} />
        </div>
      )}
    </div>
  );
}
