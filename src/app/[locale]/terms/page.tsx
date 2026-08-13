import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('legal');

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-3xl prose-almudyaf">
          <h1 className="text-4xl font-bold mb-6">{t('termsTitle')}</h1>
          <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{t('termsBody')}</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
