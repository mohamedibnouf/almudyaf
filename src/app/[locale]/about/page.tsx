import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'ar' ? 'من نحن | المضياف' : 'About | Almudyaf',
    description:
      locale === 'ar'
        ? 'المضياف منصة سعودية لمستلزمات المناسبات: شراء أو تأجير، مع توصيل أو استلام من المعرض.'
        : 'Almudyaf is a Saudi platform for event supplies: buy or rent, with delivery or showroom pickup.',
    alternates: { canonical: `/${locale}/about` },
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-16 max-w-3xl pb-28 md:pb-16">
        <p className="ds-caption text-gold-dark mb-3">{t('common.siteName')}</p>
        <h1 className="ds-h1 mb-4">{t('about.title')}</h1>
        <p className="text-muted-foreground leading-relaxed mb-8">{t('about.body')}</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/sale"><Button>{t('sections.ctaSale')}</Button></Link>
          <Link href="/rental"><Button variant="secondary">{t('sections.ctaRental')}</Button></Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
