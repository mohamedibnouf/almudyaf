import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { ContactForm } from '@/components/marketing/contact-form';
import { Mail, Phone, MapPin } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { generateWhatsAppShareUrl } from '@/lib/utils/whatsapp';

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');
  const wa = generateWhatsAppShareUrl(locale === 'ar' ? 'مرحباً المضياف' : 'Hello Almudyaf');

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>
        <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
          <div className="rounded-3xl border border-border bg-card p-8">
            <ContactForm />
          </div>
          <div className="rounded-3xl border border-border bg-card p-8 space-y-6">
            <h2 className="font-semibold text-lg">{t('info')}</h2>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Phone className="w-5 h-5 text-gold" />
              <span dir="ltr">{siteConfig.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail className="w-5 h-5 text-gold" />
              <span>{siteConfig.email}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <MapPin className="w-5 h-5 text-gold" />
              <span>{locale === 'ar' ? siteConfig.pickup.address_ar : siteConfig.pickup.address_en}</span>
            </div>
            <a href={wa} target="_blank" rel="noreferrer" className="inline-block text-gold hover:underline">
              {locale === 'ar' ? 'تواصل معنا عبر واتساب' : 'Contact us on WhatsApp'}
            </a>
          </div>
        </div>
      </div>
    </MarketingShell>
  );
}
