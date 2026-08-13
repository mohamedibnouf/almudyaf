import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Hero } from '@/components/marketing/hero';
import { SectionHeader } from '@/components/ui/section-header';
import { EventCategoryCard } from '@/components/marketing/event-category-card';
import { InvitationCard } from '@/components/marketing/invitation-card';
import { TestimonialCard } from '@/components/marketing/testimonial-card';
import { FAQAccordion } from '@/components/marketing/faq-accordion';
import { CTASection } from '@/components/marketing/cta-section';
import {
  getSiteSettings,
  getEventCategories,
  getFeaturedTemplates,
  getTestimonials,
  getFaqs,
} from '@/lib/services/content.service';
import type { Locale } from '@/config/site';
import { getLucideIcon } from '@/lib/utils/icons';
import { Star } from 'lucide-react';

interface HowItWorksStep {
  number?: number | string;
  title_ar?: string;
  title_en?: string;
  desc_ar?: string;
  desc_en?: string;
}

interface HowItWorksSettings {
  steps?: HowItWorksStep[];
}

interface FeatureItem {
  icon?: string;
  title_ar?: string;
  title_en?: string;
  desc_ar?: string;
  desc_en?: string;
}

interface FeatureSettings {
  items?: FeatureItem[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'hero' });
  return {
    title: locale === 'ar' ? 'المضياف | منصة الدعوات الرقمية الفاخرة' : 'Almudyaf | Premium Digital Invitations',
    description: t('subtitle'),
    openGraph: {
      title: locale === 'ar' ? 'المضياف' : 'Almudyaf',
      description: t('subtitle'),
      locale: locale === 'ar' ? 'ar_SA' : 'en_US',
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('sections');

  const [settings, categories, templates, testimonials, faqs] = await Promise.all([
    getSiteSettings(),
    getEventCategories(),
    getFeaturedTemplates(),
    getTestimonials(),
    getFaqs(),
  ]);

  const heroSettings = settings.hero || {};
  const statsSettings = settings.stats || {};
  const howItWorks = (settings.how_it_works as HowItWorksSettings | undefined)?.steps || [];
  const features = (settings.features as FeatureSettings | undefined)?.items || [];

  return (
    <>
      <Navbar />
      <main>
        <Hero settings={heroSettings} />

        {/* Stats */}
        <section className="py-12 border-y border-border bg-card/50">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { value: settingString(statsSettings.guests, '1000+'), label: localizedSetting(statsSettings, 'guests_label', locale) },
                { value: settingString(statsSettings.events, '500+'), label: localizedSetting(statsSettings, 'events_label', locale) },
                { value: settingString(statsSettings.years, '10+'), label: localizedSetting(statsSettings, 'years_label', locale) },
                { value: settingString(statsSettings.support, '24/7'), label: localizedSetting(statsSettings, 'support_label', locale) },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="text-3xl md:text-4xl font-bold gold-text">{stat.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="py-20">
          <div className="container mx-auto px-4">
            <SectionHeader title={t('categories')} subtitle={t('categoriesDesc')} />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {categories.map((cat, i) => (
                <EventCategoryCard key={cat.id} category={cat} locale={locale as Locale} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* Featured Templates */}
        <section id="designs" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <SectionHeader title={t('featured')} subtitle={t('featuredDesc')} />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
              {templates.map((tmpl, i) => (
                <InvitationCard key={tmpl.id} template={tmpl} locale={locale as Locale} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20">
          <div className="container mx-auto px-4">
            <SectionHeader title={t('howItWorks')} subtitle={t('howItWorksDesc')} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
              {howItWorks.map((step, i) => (
                <div key={i} className="text-center p-6">
                  <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center mx-auto mb-4">
                    <span className="text-charcoal font-bold">{step.number}</span>
                  </div>
                  <h3 className="font-semibold mb-2">
                    {locale === 'ar' ? step.title_ar : step.title_en}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {locale === 'ar' ? step.desc_ar : step.desc_en}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <SectionHeader title={t('features')} subtitle={t('featuresDesc')} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
              {features.map((feat, i) => {
                const Icon = getLucideIcon(feat.icon, Star);
                return (
                  <div key={i} className="p-5 rounded-2xl bg-card border border-border text-center">
                    <Icon className="w-8 h-8 text-gold mx-auto mb-3" />
                    <h3 className="font-semibold text-sm mb-1">
                      {locale === 'ar' ? feat.title_ar : feat.title_en}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {locale === 'ar' ? feat.desc_ar : feat.desc_en}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <SectionHeader title={t('testimonials')} subtitle={t('testimonialsDesc')} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {testimonials.map((item, i) => (
                <TestimonialCard key={item.id} testimonial={item} locale={locale as Locale} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <SectionHeader title={t('faq')} subtitle={t('faqDesc')} />
            <FAQAccordion faqs={faqs} locale={locale as Locale} />
          </div>
        </section>

        <CTASection settings={settings.cta} locale={locale} />
      </main>
      <Footer />
    </>
  );
}

function settingString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

function localizedSetting(
  settings: Record<string, unknown>,
  field: string,
  locale: string
): string {
  const localized = settings[`${field}_${locale}`];
  if (typeof localized === 'string') {
    return localized;
  }
  const fallback = settings[`${field}_ar`];
  return typeof fallback === 'string' ? fallback : '';
}
