import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { ProductMedia } from '@/components/catalog/product-media';
import { ProductCard } from '@/components/catalog/product-card';
import { SaleAddToCart } from '@/components/catalog/sale-add-to-cart';
import { RentalAddToCart } from '@/components/catalog/rental-add-to-cart';
import { getProductBySlug, getRelatedProducts } from '@/lib/services/product.service';
import { getProductSnapshot } from '@/lib/services/inventory.service';
import { formatSar } from '@/lib/utils/money';
import { getLocalizedField } from '@/lib/utils/locale';
import { Link } from '@/i18n/routing';
import type { Locale } from '@/config/site';
import type { OfferingType } from '@/types/database';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: locale === 'ar' ? 'المضياف' : 'Almudyaf' };
  const name = locale === 'ar' ? product.name_ar : product.name_en;
  const channel =
    product.offering_type === 'sale'
      ? locale === 'ar'
        ? 'للشراء'
        : 'to buy'
      : locale === 'ar'
        ? 'للتأجير'
        : 'to rent';
  const description = locale === 'ar' ? product.description_ar : product.description_en;
  return {
    title: `${name} | ${locale === 'ar' ? 'المضياف' : 'Almudyaf'}`,
    description: `${name} ${channel}. ${description}`.slice(0, 160),
    alternates: {
      canonical: `/${locale}/${product.offering_type}/${product.slug}`,
    },
  };
}

export async function ChannelProductPage({
  params,
  searchParams,
  channel,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams?: Promise<{ start?: string; end?: string }>;
  channel: OfferingType;
}) {
  const { locale, slug } = await params;
  const dates = searchParams ? await searchParams : {};
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'product' });
  const tn = await getTranslations({ locale, namespace: 'nav' });
  const te = await getTranslations({ locale, namespace: 'errors' });
  const product = await getProductBySlug(slug);
  if (!product || product.offering_type !== channel) notFound();

  const snapshot = channel === 'sale' ? await getProductSnapshot(product) : null;
  const related = (await getRelatedProducts(product)).filter((item) => item.offering_type === channel);
  const loc = locale as Locale;
  const price = channel === 'rental' ? product.rental_price : product.purchase_price;
  const category = product.product_categories
    ? getLocalizedField(product.product_categories, 'name', loc)
    : '';
  const occasion = product.event_categories
    ? getLocalizedField(product.event_categories, 'name', loc)
    : '';
  const description = getLocalizedField(product, 'description', loc);
  const specs = loc === 'ar' ? product.specs_ar : product.specs_en;
  const inStock = channel === 'sale' ? (snapshot?.available ?? 0) > 0 : null;

  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-8 md:py-12 pb-28 md:pb-12">
        <nav className="text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">{tn('home')}</Link>
          <span className="mx-2">/</span>
          <Link href={`/${channel}`} className="hover:text-foreground">
            {channel === 'sale' ? tn('sale') : tn('rental')}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{getLocalizedField(product, 'name', loc)}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <ProductMedia
            product={product}
            locale={loc}
            priority
            className="aspect-[4/5] md:aspect-square rounded-[2rem]"
          />
          <div>
            {category && (
              <p className="text-[11px] tracking-[0.18em] text-muted-foreground mb-2">{category}</p>
            )}
            <h1 className="ds-h1 mb-4">{getLocalizedField(product, 'name', loc)}</h1>
            {description && (
              <p className="text-muted-foreground leading-relaxed mb-5 line-clamp-4">{description}</p>
            )}
            <p className="text-2xl font-semibold mb-2">{formatSar(price || 0, loc)}</p>
            {channel === 'rental' && (
              <p className="text-sm text-muted-foreground mb-4">
                {product.rental_period_type === 'event' ? t('perOccasion') : t('perDay')}
                {' · '}
                {product.rental_price_unit === 'set' ? t('perSet') : t('perPiece')}
              </p>
            )}
            {channel === 'sale' && inStock !== null && (
              <p className={`text-sm mb-5 ${inStock ? 'text-success' : 'text-error'}`}>
                {inStock ? t('inStock') : te('outOfStock')}
              </p>
            )}
            {channel === 'sale' ? (
              <div className="lg:static sticky bottom-[4.75rem] md:bottom-0 z-30 -mx-4 px-4 py-3 bg-background/95 backdrop-blur-lg border-t border-border md:border-0 md:bg-transparent md:p-0 md:mx-0 md:backdrop-blur-none">
                <SaleAddToCart product={product} available={snapshot?.available ?? 0} />
              </div>
            ) : (
              <div className="lg:static sticky bottom-[4.75rem] md:bottom-0 z-30 -mx-4 px-4 py-3 bg-background/95 backdrop-blur-lg border-t border-border md:border-0 md:bg-transparent md:p-0 md:mx-0 md:backdrop-blur-none">
                <RentalAddToCart product={product} initialStart={dates.start} initialEnd={dates.end} />
              </div>
            )}
          </div>
        </div>

        {description && (
          <section className="mt-12 max-w-3xl">
            <h2 className="text-xl font-semibold mb-3">{t('about')}</h2>
            <p className="text-muted-foreground leading-relaxed">{description}</p>
          </section>
        )}

        {specs && (
          <section className="mt-10 max-w-3xl">
            <h2 className="text-xl font-semibold mb-3">{t('features')}</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{specs}</p>
          </section>
        )}

        {occasion && (
          <section className="mt-10">
            <h2 className="text-xl font-semibold mb-3">{t('occasions')}</h2>
            <span className="inline-flex rounded-full bg-card px-4 py-2 text-sm">{occasion}</span>
          </section>
        )}

        <section className="mt-10 max-w-3xl">
          <h2 className="text-xl font-semibold mb-3">{t('deliveryPickup')}</h2>
          <p className="text-muted-foreground leading-relaxed">{t('deliveryPickupDesc')}</p>
        </section>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-semibold mb-6">{t('related')}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} channel={channel} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
