import { setRequestLocale } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';

export function PolicyContent({
  locale,
  titleAr,
  titleEn,
  bodyAr,
  bodyEn,
}: {
  locale: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
}) {
  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-16 max-w-3xl">
        <h1 className="text-3xl font-bold mb-4">{locale === 'ar' ? titleAr : titleEn}</h1>
        <p className="text-muted-foreground leading-relaxed">{locale === 'ar' ? bodyAr : bodyEn}</p>
      </main>
      <Footer />
    </>
  );
}

export async function renderPolicy(
  params: Promise<{ locale: string }>,
  content: { titleAr: string; titleEn: string; bodyAr: string; bodyEn: string }
) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PolicyContent locale={locale} {...content} />;
}
