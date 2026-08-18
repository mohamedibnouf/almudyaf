import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { searchOpsProducts } from '@/lib/services/ops.service';
import { firstParam, numberParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty, OpsPager } from '@/components/ops/ops-empty';
import { formatSar } from '@/lib/utils/money';
import type { OfferingType } from '@/types/database';
import type { Locale } from '@/config/site';
import { getDomainActor } from '@/lib/domain/context';
import { canManageCatalog } from '@/lib/domain/authz';

export default async function AdminProductsPage({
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
  const active = firstParam(query.active);
  let result;
  try {
    result = await searchOpsProducts({
      query: q,
      offeringType: type === 'sale' || type === 'rental' ? type : undefined,
      isActive: active === 'true' ? true : active === 'false' ? false : undefined,
      includeInactive: true,
      page,
      pageSize: 20,
    });
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const actor = await getDomainActor();
  const canEdit = canManageCatalog(actor);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('products')}</h1>
        {canEdit && (
          <Link href="/admin/products/new" className="h-11 px-4 inline-flex items-center rounded-xl bg-gold text-charcoal">
            {t('newProduct')}
          </Link>
        )}
      </div>
      <form className="grid md:grid-cols-4 gap-3 ds-card-admin p-4">
        <input name="q" defaultValue={q} placeholder={t('search')} className="h-11 rounded-xl border border-border px-3" />
        <select name="type" defaultValue={type || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('all')}</option>
          <option value="sale">{t('sale')}</option>
          <option value="rental">{t('rental')}</option>
        </select>
        <select name="active" defaultValue={active || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('all')}</option>
          <option value="true">{t('active')}</option>
          <option value="false">{t('inactive')}</option>
        </select>
        <button type="submit" className="h-11 rounded-xl bg-gold text-charcoal">{t('apply')}</button>
      </form>
      {result.items.length === 0 ? (
        <OpsEmpty message={t('emptyProducts')} />
      ) : (
        <div className="rounded-2xl border border-border bg-card divide-y">
          {result.items.map((product) => (
            <div key={product.id} className="p-4 flex justify-between gap-4">
              <div>
                <Link href={`/admin/products/${product.id}/edit`} className="font-medium text-gold">
                  {locale === 'ar' ? product.name_ar : product.name_en}
                </Link>
                <p className="text-sm text-muted-foreground">{product.sku} · {t(product.offering_type)}</p>
              </div>
              <p className="text-sm">
                {product.offering_type === 'rental'
                  ? formatSar(product.rental_price ?? 0, locale as Locale)
                  : formatSar(product.purchase_price ?? 0, locale as Locale)}
              </p>
            </div>
          ))}
          <div className="p-4">
            <OpsPager
              page={result.page}
              pageSize={result.pageSize}
              total={result.total}
              href={(p) => `/admin/products?q=${q || ''}&type=${type || ''}&active=${active || ''}&page=${p}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
