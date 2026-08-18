import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getOpsProductForm } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { ProductForm } from '@/components/ops/product-form';

export default async function NewProductPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  let data;
  try {
    data = await getOpsProductForm();
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  if (!data.canEditCatalog) redirect(`/${locale}/admin/products`);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('newProduct')}</h1>
      <ProductForm
        product={null}
        categories={data.categories}
        events={data.events}
        canEditCatalog={data.canEditCatalog}
        canEditStock={data.canEditStock}
      />
    </div>
  );
}
