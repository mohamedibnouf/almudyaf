import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getOpsInventory } from '@/lib/services/ops.service';
import { firstParam, numberParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty, OpsPager } from '@/components/ops/ops-empty';
import type { OfferingType } from '@/types/database';

export default async function AdminInventoryPage({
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
  const q = firstParam(query.q);
  const type = firstParam(query.type) as OfferingType | undefined;
  let data;
  try {
    data = await getOpsInventory(page, q, type === 'sale' || type === 'rental' ? type : undefined);
  } catch (error) {
    handleOpsPageError(error, locale);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('inventory')}</h1>
      <form className="grid md:grid-cols-3 gap-3 ds-card-admin p-4">
        <input name="q" defaultValue={q} placeholder={t('search')} className="h-11 rounded-xl border border-border px-3" />
        <select name="type" defaultValue={type || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('all')}</option>
          <option value="sale">{t('sale')}</option>
          <option value="rental">{t('rental')}</option>
        </select>
        <button type="submit" className="h-11 rounded-xl bg-gold text-charcoal">{t('apply')}</button>
      </form>
      {data.snapshots.length === 0 ? (
        <OpsEmpty message={t('emptyProducts')} />
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-start p-3">{t('products')}</th>
                <th className="text-start p-3">{t('sku')}</th>
                <th className="text-start p-3">{t('channel')}</th>
                <th className="text-start p-3">{t('available')}</th>
                <th className="text-start p-3">{t('reserved')}</th>
                <th className="text-start p-3">{t('total')}</th>
                <th className="text-start p-3">{t('status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.snapshots.map(({ product, snapshot }) => (
                <tr key={product.id}>
                  <td className="p-3">{locale === 'ar' ? product.name_ar : product.name_en}</td>
                  <td className="p-3">{product.sku}</td>
                  <td className="p-3">{t(product.offering_type)}</td>
                  <td className="p-3">{snapshot.available}</td>
                  <td className="p-3">{snapshot.reserved}</td>
                  <td className="p-3">{snapshot.total}</td>
                  <td className="p-3">{snapshot.available <= 0 ? t('unavailable') : t('available')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4">
            <OpsPager page={data.page} pageSize={data.pageSize} total={data.total} href={(p) => `/admin/inventory?q=${q || ''}&type=${type || ''}&page=${p}`} />
          </div>
        </div>
      )}
    </div>
  );
}
