import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';

export function Hero() {
  const t = useTranslations('hero');
  const locale = useLocale();
  const Arrow = locale === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="relative min-h-[72vh] md:min-h-[82vh] overflow-hidden bg-charcoal text-off-white">
      <Image
        src="/brand/hero-event.jpg"
        alt={t('title')}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/88 via-charcoal/55 to-charcoal/25 rtl:bg-gradient-to-l" />
      <div className="container mx-auto px-4 relative z-10 flex min-h-[72vh] md:min-h-[82vh] items-end md:items-center py-16 md:py-24">
        <div className="max-w-xl">
          <p className="ds-caption text-gold mb-4">{t('badge')}</p>
          <h1 className="ds-display mb-5">{t('title')}</h1>
          <p className="text-lg text-off-white/80 leading-relaxed mb-8 max-w-md">{t('subtitle')}</p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <Link href="/#channels">
              <Button size="lg" className="w-full sm:w-auto">
                {t('ctaBrowse')}
                <Arrow className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/sale">
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto border-off-white/40 text-off-white hover:bg-off-white/10"
              >
                {t('ctaSale')}
              </Button>
            </Link>
            <Link href="/rental">
              <Button
                variant="ghost"
                size="lg"
                className="w-full sm:w-auto text-off-white hover:bg-off-white/10"
              >
                {t('ctaRental')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
