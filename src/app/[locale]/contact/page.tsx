import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { ContactForm } from '@/components/marketing/contact-form';
import { Mail, Phone, MapPin } from 'lucide-react';
import { siteConfig } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'ar' ? 'تواصل معنا | المضياف' : 'Contact | Almudyaf',
    description:
      locale === 'ar'
        ? 'تواصل مع المضياف لترتيب طلب الشراء أو التأجير.'
        : 'Contact Almudyaf to arrange a sale or rental order.',
    alternates: { canonical: `/${locale}/contact` },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');

  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-16 pb-28 md:pb-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">{t('title')}</h1>
            <p className="text-muted-foreground">{t('subtitle')}</p>
          </div>
          <div className="grid md:grid-cols-5 gap-10">
            <div className="md:col-span-3">
              <ContactForm />
            </div>
            <div className="md:col-span-2 space-y-4">
              <div className="p-5 rounded-2xl bg-card border border-border">
                <div className="flex items-center gap-3 mb-2">
                  <Phone className="w-5 h-5 text-gold" />
                  <p className="font-medium">{t('phone')}</p>
                </div>
                <p className="text-sm text-muted-foreground" dir="ltr">
                  {siteConfig.contact.phone}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-card border border-border">
                <div className="flex items-center gap-3 mb-2">
                  <Mail className="w-5 h-5 text-gold" />
                  <p className="font-medium">{t('email')}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {siteConfig.contact.email}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-card border border-border">
                <div className="flex items-center gap-3 mb-2">
                  <MapPin className="w-5 h-5 text-gold" />
                  <p className="font-medium">{t('address')}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {locale === 'ar' ? siteConfig.pickup.address_ar : siteConfig.pickup.address_en}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
