'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export function CTASection({
  settings,
  locale = 'ar',
}: {
  settings?: Record<string, unknown>;
  locale?: string;
}) {
  const t = useTranslations('sections');
  const title = locale === 'ar'
    ? (settings?.title_ar as string) || t('cta')
    : (settings?.title_en as string) || t('cta');
  const subtitle = locale === 'ar'
    ? (settings?.subtitle_ar as string) || t('ctaDesc')
    : (settings?.subtitle_en as string) || t('ctaDesc');

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 gold-gradient opacity-90" />
      <div className="container mx-auto px-4 relative z-10 text-center max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-3xl md:text-4xl font-bold text-charcoal mb-4">{title}</h2>
          <p className="text-charcoal/70 text-lg mb-8">{subtitle}</p>
          <Link href="/products">
            <Button size="lg" variant="secondary">{locale === 'ar' ? 'تصفح المنتجات' : 'Browse products'}</Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
