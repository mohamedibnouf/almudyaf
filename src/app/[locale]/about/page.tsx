import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <h1 className="text-4xl font-bold mb-6">{t('title')}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-6">{t('intro')}</p>
          <ul className="space-y-3 mb-8">
            <li className="flex gap-3"><span className="text-gold">✓</span>{t('point1')}</li>
            <li className="flex gap-3"><span className="text-gold">✓</span>{t('point2')}</li>
            <li className="flex gap-3"><span className="text-gold">✓</span>{t('point3')}</li>
            <li className="flex gap-3"><span className="text-gold">✓</span>{t('point4')}</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">{t('close')}</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
