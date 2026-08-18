import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ProductCard } from '@/components/catalog/product-card';
import { CatalogToolbar } from '@/components/catalog/catalog-toolbar';
import { searchCatalogPage, getProductCategories, getEventCategories } from '@/lib/services/product.service';
import { buttonVariants } from '@/components/ui/button';
import type { OfferingType } from '@/types/database';
import type { Locale } from '@/config/site';

export interface CatalogQuery {
  q?: string;
  category?: string;
  event?: string;
  sort?: string;
  page?: string;
  start?: string;
  end?: string;
}

export async function ChannelCatalog({
  channel,
  locale,
  query,
}: {
  channel: OfferingType;
  locale: Locale;
  query: CatalogQuery;
}) {
  const t = await getTranslations({ locale, namespace: 'catalog' });
  const tn = await getTranslations({ locale, namespace: 'nav' });
  const page = Math.max(1, Number(query.page || 1));
  const [result, categories, events] = await Promise.all([
    searchCatalogPage({
      query: query.q,
      productCategory: query.category,
      eventCategory: query.event,
      operation: channel,
      sort: (query.sort as 'newest' | 'popular' | 'price-asc' | 'price-desc') || 'newest',
      page,
      pageSize: 12,
    }),
    getProductCategories(),
    getEventCategories(),
  ]);

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const params = (overrides: Record<string, string | number | undefined>) => {
    const search = new URLSearchParams();
    const next = {
      q: query.q,
      category: query.category,
      event: query.event,
      sort: query.sort || 'newest',
      page: String(page),
      ...overrides,
    };
    Object.entries(next).forEach(([key, value]) => {
      if (value) search.set(key, String(value));
    });
    const qs = search.toString();
    return `/${channel}${qs ? `?${qs}` : ''}`;
  };

  return (
    <main className="container mx-auto px-4 py-8 md:py-12 pb-28 md:pb-12">
      <nav className="text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">{tn('home')}</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{channel === 'sale' ? tn('sale') : tn('rental')}</span>
      </nav>
      <header className="max-w-2xl mb-10">
        <p className="ds-caption text-gold-dark mb-3">
          {channel === 'sale' ? t('saleEyebrow') : t('rentalEyebrow')}
        </p>
        <h1 className="ds-h1 mb-3">
          {channel === 'sale' ? t('saleTitle') : t('rentalTitle')}
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          {channel === 'sale' ? t('saleSubtitle') : t('rentalSubtitle')}
        </p>
      </header>
      <CatalogToolbar
        channel={channel}
        locale={locale}
        query={query}
        categories={categories}
        events={events}
        total={result.total}
      />
      {result.items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-lg mb-4">{t('empty')}</p>
          <Link href={`/${channel}`} className={buttonVariants({ variant: 'dark', className: 'min-h-11' })}>
            {t('emptyTry')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {result.items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              channel={channel}
              startDate={query.start}
              endDate={query.end}
            />
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-10">
          {page > 1 && (
            <Link href={params({ page: page - 1 })} className="px-4 py-2 min-h-11 inline-flex items-center rounded-xl bg-card">
              {t('previous')}
            </Link>
          )}
          <span className="text-sm text-muted-foreground">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Link href={params({ page: page + 1 })} className="px-4 py-2 min-h-11 inline-flex items-center rounded-xl bg-card">
              {t('next')}
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
