import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getOpsProductForm } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { ProductForm } from '@/components/ops/product-form';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  let data;
  try {
    data = await getOpsProductForm(id);
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('editProduct')}</h1>
      <ProductForm
        product={data.product}
        categories={data.categories}
        events={data.events}
        canEditCatalog={data.canEditCatalog}
        canEditStock={data.canEditStock}
      />
    </div>
  );
}
