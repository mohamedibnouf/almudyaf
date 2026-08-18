import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { Hero } from '@/components/marketing/hero';
import { TrustStrip } from '@/components/marketing/trust-strip';
import { ProductCard } from '@/components/catalog/product-card';
import { getTestimonials } from '@/lib/services/content.service';
import { getChannelHighlights, getEventCategories, getProductCategories } from '@/lib/services/product.service';
import type { Locale } from '@/config/site';
import { Link } from '@/i18n/routing';
import { CalendarDays, Check, Package, Store, Truck } from 'lucide-react';
import { TestimonialCard } from '@/components/marketing/testimonial-card';
import { CTASection } from '@/components/marketing/cta-section';
import { getLocalizedField } from '@/lib/utils/locale';
import { BrandMark } from '@/components/ds/brand-mark';
import { buttonVariants } from '@/components/ui/button';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'ar' ? 'المضياف | مستلزمات المناسبات شراء وتأجير' : 'Almudyaf | Event supplies to buy and rent',
    description:
      locale === 'ar'
        ? 'المضياف يوفر مستلزمات المناسبات والحفلات للشراء والتأجير، مع إمكانية التوصيل أو الاستلام من المعرض.'
        : 'Buy or rent event supplies from Almudyaf, with delivery to your location or showroom pickup.',
    alternates: { canonical: `/${locale}` },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'sections' });
  const loc = locale as Locale;
  const [productCategories, eventCategories, saleFeatured, rentalFeatured, testimonials] = await Promise.all([
    getProductCategories(),
    getEventCategories(),
    getChannelHighlights('sale'),
    getChannelHighlights('rental'),
    getTestimonials(),
  ]);

  const saleSteps = [t('saleStep1'), t('saleStep2'), t('saleStep3'), t('saleStep4')];
  const rentalSteps = [t('rentalStep1'), t('rentalStep2'), t('rentalStep3'), t('rentalStep4'), t('rentalStep5')];
  const why = [
    { icon: Package, label: t('whyCurated') },
    { icon: Check, label: t('whyChannels') },
    { icon: Truck, label: t('whyDelivery') },
    { icon: Store, label: t('whyPickup') },
    { icon: CalendarDays, label: t('whyRentalDates') },
    { icon: Check, label: t('whyTracking') },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <TrustStrip />

        {productCategories.length > 0 && (
          <section id="categories" className="py-16 md:py-24">
            <div className="container mx-auto px-4">
              <h2 className="ds-h2 mb-2">{t('needTitle')}</h2>
              <p className="text-muted-foreground mb-10 max-w-xl">{t('needDesc')}</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
                {productCategories.map((category, index) => (
                  <article
                    key={category.id}
                    className="overflow-hidden rounded-2xl border border-border bg-card h-full flex flex-col"
                  >
                    <div
                      className={`aspect-[4/3] relative overflow-hidden flex items-end p-4 ${
                        index % 3 === 0 ? 'bg-charcoal text-off-white' : index % 3 === 1 ? 'bg-sand' : 'bg-warm-sand'
                      }`}
                    >
                      <span className="pointer-events-none absolute -bottom-2 -end-1 text-4xl font-bold opacity-10 tracking-tight">
                        ALMUDYAF
                      </span>
                      <span className="absolute top-3 start-3">
                        <BrandMark size="sm" />
                      </span>
                      <span className="absolute top-3 end-3 h-8 w-px bg-gold" aria-hidden />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-semibold mb-1">{locale === 'ar' ? category.name_ar : category.name_en}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                        {getLocalizedField(category, 'description', loc)}
                      </p>
                      <div className="mt-auto flex flex-wrap gap-2">
                        <Link
                          href={`/sale?category=${category.slug}`}
                          className="text-xs font-medium min-h-11 inline-flex items-center text-gold-dark"
                        >
                          {t('shopSale')}
                        </Link>
                        <Link
                          href={`/rental?category=${category.slug}`}
                          className="text-xs font-medium min-h-11 inline-flex items-center text-muted-foreground hover:text-foreground"
                        >
                          {t('shopRental')}
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section id="channels" className="py-8 md:py-12">
          <div className="container mx-auto px-4">
            <h2 className="ds-h2 mb-8 max-w-2xl">{t('channelsTitle')}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Link href="/sale" className="relative min-h-[320px] md:min-h-[420px] overflow-hidden rounded-2xl text-off-white block group">
                <Image src="/brand/path-sale.jpg" alt={t('buyCardTitle')} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" />
                <div className="absolute inset-0 bg-charcoal/55" />
                <div className="relative z-10 h-full flex flex-col justify-end p-8 md:p-10">
                  <p className="ds-caption text-gold mb-3">{t('buyCardTitle')}</p>
                  <h3 className="ds-h2 mb-3">{t('buyCardTitle')}</h3>
                  <p className="text-off-white/80 mb-6 max-w-md">{t('buyCardDesc')}</p>
                  <span className={buttonVariants({ className: 'w-fit pointer-events-none' })}>{t('buyCardCta')}</span>
                </div>
              </Link>
              <Link href="/rental" className="relative min-h-[320px] md:min-h-[420px] overflow-hidden rounded-2xl text-off-white block group">
                <Image src="/brand/path-rental.jpg" alt={t('rentCardTitle')} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" />
                <div className="absolute inset-0 bg-charcoal/50" />
                <div className="relative z-10 h-full flex flex-col justify-end p-8 md:p-10">
                  <p className="ds-caption text-gold mb-3">{t('rentCardTitle')}</p>
                  <h3 className="ds-h2 mb-3">{t('rentCardTitle')}</h3>
                  <p className="text-off-white/80 mb-6 max-w-md">{t('rentCardDesc')}</p>
                  <span className={buttonVariants({ variant: 'secondary', className: 'w-fit pointer-events-none border-off-white/40 text-off-white' })}>
                    {t('rentCardCta')}
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {(saleFeatured.length > 0 || rentalFeatured.length > 0) && (
          <section className="py-16 md:py-24">
            <div className="container mx-auto px-4">
              {saleFeatured.length > 0 && (
                <div className="mb-14">
                  <div className="flex items-end justify-between gap-4 mb-6">
                    <h2 className="ds-h2">{t('featuredSale')}</h2>
                    <Link href="/sale" className="text-sm font-medium text-gold-dark min-h-11 inline-flex items-center">
                      {t('viewSale')}
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {saleFeatured.slice(0, 4).map((product) => (
                      <ProductCard key={product.id} product={product} channel="sale" />
                    ))}
                  </div>
                </div>
              )}
              {rentalFeatured.length > 0 && (
                <div>
                  <div className="flex items-end justify-between gap-4 mb-6">
                    <h2 className="ds-h2">{t('featuredRental')}</h2>
                    <Link href="/rental" className="text-sm font-medium text-gold-dark min-h-11 inline-flex items-center">
                      {t('viewRental')}
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {rentalFeatured.slice(0, 4).map((product) => (
                      <ProductCard key={product.id} product={product} channel="rental" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {eventCategories.length > 0 && (
          <section id="occasions" className="py-16 md:py-24 ds-section-sand">
            <div className="container mx-auto px-4">
              <h2 className="ds-h2 mb-2">{t('events')}</h2>
              <p className="text-muted-foreground mb-10 max-w-xl">{t('eventsDesc')}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {eventCategories.map((category, index) => (
                  <article
                    key={category.id}
                    className={`rounded-2xl p-5 min-h-[160px] flex flex-col justify-end border border-border ${
                      index % 2 === 0 ? 'bg-charcoal text-off-white' : 'bg-card'
                    }`}
                  >
                    <span className="h-8 w-px bg-gold mb-4" aria-hidden />
                    <h3 className="font-semibold">{locale === 'ar' ? category.name_ar : category.name_en}</h3>
                    <p className={`text-xs mt-1 line-clamp-2 ${index % 2 === 0 ? 'text-off-white/70' : 'text-muted-foreground'}`}>
                      {getLocalizedField(category, 'description', loc)}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-3">
                      <Link href={`/sale?event=${category.slug}`} className="text-xs font-medium min-h-11 inline-flex items-center">
                        {t('shopSale')}
                      </Link>
                      <Link href={`/rental?event=${category.slug}`} className="text-xs font-medium min-h-11 inline-flex items-center opacity-80">
                        {t('shopRental')}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <h2 className="ds-h2 mb-10">{t('whyTitle')}</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
              {why.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <item.icon className="w-5 h-5 text-gold-dark mt-0.5 shrink-0" aria-hidden />
                  <span className="font-medium">{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how-it-works" className="py-16 md:py-24 bg-charcoal text-off-white">
          <div className="container mx-auto px-4">
            <h2 className="ds-h2 mb-2">{t('howItWorks')}</h2>
            <p className="text-off-white/70 mb-12 max-w-xl">{t('howItWorksDesc')}</p>
            <div className="grid md:grid-cols-2 gap-10 md:gap-16">
              <div>
                <p className="ds-caption text-gold mb-6">{t('saleHowTitle')}</p>
                <ol className="space-y-5">
                  {saleSteps.map((step, index) => (
                    <li key={step} className="flex gap-4">
                      <span className="text-gold font-semibold w-8 shrink-0">{String(index + 1).padStart(2, '0')}</span>
                      <p className="font-medium">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <p className="ds-caption text-gold mb-6">{t('rentalHowTitle')}</p>
                <ol className="space-y-5">
                  {rentalSteps.map((step, index) => (
                    <li key={step} className="flex gap-4">
                      <span className="text-gold font-semibold w-8 shrink-0">{String(index + 1).padStart(2, '0')}</span>
                      <p className="font-medium">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <h2 className="ds-h2 mb-10">{t('fulfillmentTitle')}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-sand p-8 md:p-10">
                <Truck className="w-6 h-6 text-gold-dark mb-4" aria-hidden />
                <h3 className="text-2xl font-semibold mb-2">{t('deliveryTitle')}</h3>
                <p className="text-muted-foreground">{t('deliveryDesc')}</p>
              </div>
              <div className="rounded-2xl bg-charcoal text-off-white p-8 md:p-10">
                <Store className="w-6 h-6 text-gold mb-4" aria-hidden />
                <h3 className="text-2xl font-semibold mb-2">{t('pickupTitle')}</h3>
                <p className="text-off-white/70">{t('pickupDesc')}</p>
              </div>
            </div>
          </div>
        </section>

        {testimonials.length > 0 && (
          <section className="py-16">
            <div className="container mx-auto px-4">
              <h2 className="ds-h2 mb-8">{t('testimonials')}</h2>
              <div className="grid md:grid-cols-3 gap-5">
                {testimonials.slice(0, 3).map((item, i) => (
                  <TestimonialCard key={item.id} testimonial={item} locale={loc} index={i} />
                ))}
              </div>
            </div>
          </section>
        )}

        <CTASection />
      </main>
      <Footer />
    </>
  );
}
