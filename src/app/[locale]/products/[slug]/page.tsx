import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { ProductCard } from '@/components/shop/product-card';
import { ProductConfigure } from '@/components/shop/product-configure';
import { getProductBySlug, getRelatedProducts, getAvailableForDates } from '@/lib/services/product.service';
import { getLocalizedField } from '@/lib/utils/locale';
import type { Locale } from '@/config/site';

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, available] = await Promise.all([
    getRelatedProducts(product),
    getAvailableForDates(product.id),
  ]);

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-12 grid lg:grid-cols-2 gap-10">
        <ProductConfigure product={product} available={available} locale={locale as Locale} />
        <div className="space-y-5">
          <p className="text-sm text-gold">{product.product_categories ? getLocalizedField(product.product_categories, 'name', locale as Locale) : product.sku}</p>
          <h1 className="text-3xl font-bold">{getLocalizedField(product, 'name', locale as Locale)}</h1>
          <p className="text-muted-foreground leading-relaxed">{getLocalizedField(product, 'description', locale as Locale)}</p>
          {product.specs_ar && (
            <div className="rounded-2xl border border-border bg-card p-4 text-sm">
              {locale === 'ar' ? product.specs_ar : product.specs_en}
            </div>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <div className="container mx-auto px-4 pb-16">
          <h2 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'منتجات مشابهة' : 'Related products'}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </MarketingShell>
  );
}
