import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { InvitationCard } from '@/components/marketing/invitation-card';
import { getAllTemplates } from '@/lib/services/content.service';
import type { Locale } from '@/config/site';

export default async function DesignsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('sections');
  const templates = await getAllTemplates();

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-3">{t('featured')}</h1>
            <p className="text-muted-foreground">{t('featuredDesc')}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {templates.map((tmpl, i) => (
              <InvitationCard key={tmpl.id} template={tmpl} locale={locale as Locale} index={i} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
