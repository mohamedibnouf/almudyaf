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
    title: locale === 'ar' ? 'المضياف | تأجير مستلزمات المناسبات' : 'Almudyaf | Rent event supplies',
    alternates: { canonical: `/${locale}/rental` },
    description:
      locale === 'ar'
        ? 'اختر المنتجات، حدد التاريخ، تحقق من التوفر، ثم اطلب التوصيل أو الاستلام.'
        : 'Choose products, set dates, check availability, then request delivery or pickup.',
  };
}

export default async function RentalCatalogPage({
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
      <ChannelCatalog channel="rental" locale={locale as Locale} query={query} />
      <Footer />
    </>
  );
}
