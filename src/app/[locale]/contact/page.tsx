import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { ContactForm } from '@/components/marketing/contact-form';
import { Mail, Phone, MapPin } from 'lucide-react';

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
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
                <span dir="ltr">+966 544441752</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <Mail className="w-5 h-5 text-gold" />
                <span>karam@almudiyaf.com</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <MapPin className="w-5 h-5 text-gold" />
                <span>{locale === 'ar' ? 'المدينة المنورة، المملكة العربية السعودية' : 'Medina, Saudi Arabia'}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
