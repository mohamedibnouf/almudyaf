import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { Hero } from '@/components/marketing/hero';
import { SectionHeader } from '@/components/ui/section-header';
import { EventCategoryCard } from '@/components/marketing/event-category-card';
import { ProductCard } from '@/components/shop/product-card';
import { TestimonialCard } from '@/components/marketing/testimonial-card';
import { FAQAccordion } from '@/components/marketing/faq-accordion';
import { CTASection } from '@/components/marketing/cta-section';
import { LucideIconView } from '@/lib/utils/icons';
import {
  getSiteSettings,
  getEventCategories,
  getProductCategories,
  getFeaturedProducts,
  getTestimonials,
  getFaqs,
} from '@/lib/services/content.service';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { Link } from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'hero' });
  return {
    title: locale === 'ar' ? 'المضياف | مستلزمات المناسبات والحفلات' : 'Almudyaf | Event & party supplies',
    description: t('subtitle'),
    keywords: locale === 'ar'
      ? ['مستلزمات حفلات', 'تأجير مستلزمات مناسبات', 'تأجير كراسي', 'تأجير طاولات', 'مستلزمات زفاف', 'مستلزمات حفلات السعودية']
      : ['event rental', 'party supplies', 'chair rental', 'table rental', 'wedding supplies Saudi'],
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('sections');
  const th = await getTranslations('how');
  const tj = await getTranslations('journey');

  const [settings, eventCategories, productCategories, featured, testimonials, faqs] = await Promise.all([
    getSiteSettings(),
    getEventCategories(),
    getProductCategories(),
    getFeaturedProducts(),
    getTestimonials(),
    getFaqs(),
  ]);

  const steps = [
    { title: th('s1t'), desc: th('s1d') },
    { title: th('s2t'), desc: th('s2d') },
    { title: th('s3t'), desc: th('s3d') },
    { title: th('s4t'), desc: th('s4d') },
  ];

  return (
    <MarketingShell>
      <Hero settings={settings.hero} />

      <section className="py-10 border-y border-border bg-card/50">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[tj('rent'), tj('buy'), tj('pickup'), tj('return')].map((label) => (
            <div key={label} className="rounded-2xl border border-gold/20 bg-gold/5 py-6 text-center">
              <p className="font-semibold text-gold">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="categories" className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader title={t('categories')} subtitle={t('categoriesDesc')} />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {eventCategories.map((category, index) => (
              <EventCategoryCard key={category.id} category={category} locale={locale as Locale} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <SectionHeader title={t('productCategories')} subtitle={t('productCategoriesDesc')} />
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {productCategories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="rounded-2xl border border-border bg-card p-4 text-center hover:border-gold/40 transition-colors"
              >
                <LucideIconView name={category.icon} className="w-6 h-6 text-gold mx-auto mb-2" />
                <p className="text-sm font-medium">{getLocalizedField(category, 'name', locale as Locale)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="featured" className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader title={t('featured')} subtitle={t('featuredDesc')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <SectionHeader title={t('howItWorks')} subtitle={t('howItWorksDesc')} />
          <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {steps.map((step, index) => (
              <div key={step.title} className="text-center p-6">
                <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center mx-auto mb-4">
                  <span className="text-charcoal font-bold">{index + 1}</span>
                </div>
                <h3 className="font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader title={t('testimonials')} subtitle={t('testimonialsDesc')} />
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((item, index) => (
              <TestimonialCard key={item.id} testimonial={item} locale={locale as Locale} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <SectionHeader title={t('faq')} subtitle={t('faqDesc')} />
          <FAQAccordion faqs={faqs} locale={locale as Locale} />
        </div>
      </section>

      <CTASection settings={settings.cta} locale={locale} />
    </MarketingShell>
  );
}
