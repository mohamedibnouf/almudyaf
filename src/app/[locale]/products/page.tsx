import { setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { ProductCard } from '@/components/shop/product-card';
import { ProductFiltersForm } from '@/components/shop/product-filters';
import { listProducts } from '@/lib/services/product.service';
import { getEventCategories, getProductCategories } from '@/lib/services/content.service';
import type { ProductFilters } from '@/types/database';

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);

  const filters: ProductFilters = {
    search: query.q,
    productCategory: query.category,
    eventCategory: query.event,
    operation: query.operation as ProductFilters['operation'],
    availability: query.availability as ProductFilters['availability'],
    availableOn: query.date,
    sort: (query.sort as ProductFilters['sort']) || 'newest',
  };

  const [products, productCategories, eventCategories] = await Promise.all([
    listProducts(filters),
    getProductCategories(),
    getEventCategories(),
  ]);

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">{locale === 'ar' ? 'المنتجات' : 'Products'}</h1>
        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          <ProductFiltersForm
            productCategories={productCategories}
            eventCategories={eventCategories}
            current={filters}
          />
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </MarketingShell>
  );
}
