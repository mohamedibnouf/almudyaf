import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getOpsCategories } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { saveOpsCategory } from '@/lib/actions/ops-actions';
import { OpsEmpty } from '@/components/ops/ops-empty';

export default async function AdminCategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  let data;
  try {
    data = await getOpsCategories();
  } catch (error) {
    handleOpsPageError(error, locale);
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="space-y-4">
        <h1 className="text-xl font-bold">{t('categories')}</h1>
        {data.productCategories.length === 0 ? (
          <OpsEmpty message={t('emptyCategories')} />
        ) : (
          <div className="rounded-2xl border border-border bg-card divide-y">
            {data.productCategories.map((category) => (
              <div key={category.id} className="p-3 flex justify-between">
                <span>{locale === 'ar' ? category.name_ar : category.name_en}</span>
                <span className="text-xs text-muted-foreground">{category.is_active ? t('active') : t('inactive')}</span>
              </div>
            ))}
          </div>
        )}
        <form action={async (formData) => {
          'use server';
          await saveOpsCategory({
            id: crypto.randomUUID(),
            name_ar: String(formData.get('name_ar') || ''),
            name_en: String(formData.get('name_en') || ''),
            slug: String(formData.get('slug') || ''),
            description_ar: null,
            description_en: null,
            icon: null,
            is_active: true,
            sort_order: data.productCategories.length + 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }} className="ds-card-admin space-y-3">
          <input name="name_ar" required placeholder={t('nameAr')} className="h-11 w-full rounded-xl border border-border px-3" />
          <input name="name_en" required placeholder={t('nameEn')} className="h-11 w-full rounded-xl border border-border px-3" />
          <input name="slug" required placeholder={t('slug')} className="h-11 w-full rounded-xl border border-border px-3" />
          <button type="submit" className="h-11 px-4 rounded-xl bg-gold text-charcoal">{t('save')}</button>
        </form>
      </section>
      <section>
        <h2 className="text-xl font-bold mb-4">{t('occasions')}</h2>
        <div className="rounded-2xl border border-border bg-card divide-y">
          {data.eventCategories.map((category) => (
            <div key={category.id} className="p-3">{locale === 'ar' ? category.name_ar : category.name_en}</div>
          ))}
        </div>
      </section>
    </div>
  );
}
