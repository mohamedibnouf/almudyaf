import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export function CTASection() {
  const t = useTranslations('sections');

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-charcoal" />
      <div className="container mx-auto px-4 relative z-10 text-center max-w-2xl">
        <h2 className="ds-h1 text-off-white mb-4">{t('cta')}</h2>
        <p className="text-off-white/75 text-lg mb-8 leading-relaxed">{t('ctaDesc')}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/sale">
            <Button size="lg" className="w-full sm:w-auto">{t('ctaSale')}</Button>
          </Link>
          <Link href="/rental">
            <Button size="lg" variant="secondary" className="w-full sm:w-auto">
              {t('ctaRental')}
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
