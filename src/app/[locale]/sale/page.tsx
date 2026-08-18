import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { ChannelCatalog, type CatalogQuery } from '@/components/catalog/channel-catalog';
import type { Locale } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'ar' ? 'المضياف | شراء مستلزمات المناسبات' : 'Almudyaf | Buy event supplies',
    alternates: { canonical: `/${locale}/sale` },
    description:
      locale === 'ar'
        ? 'منتجات مختارة للشراء، مع توصيل إلى موقعك أو استلام من المعرض.'
        : 'Selected products to buy, with delivery to your location or showroom pickup.',
  };
}

export default async function SaleCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<CatalogQuery>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  return (
    <>
      <SiteHeader />
      <ChannelCatalog channel="sale" locale={locale as Locale} query={query} />
      <Footer />
    </>
  );
}
