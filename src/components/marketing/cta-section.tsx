'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

interface CTASectionProps {
  settings?: Record<string, unknown>;
  locale?: string;
}

export function CTASection({ settings, locale = 'ar' }: CTASectionProps) {
  const t = useTranslations('sections');

  const title = locale === 'ar'
    ? (settings?.title_ar as string) || t('cta')
    : (settings?.title_en as string) || t('cta');
  const subtitle = locale === 'ar'
    ? (settings?.subtitle_ar as string) || t('ctaDesc')
    : (settings?.subtitle_en as string) || t('ctaDesc');
  const buttonText = locale === 'ar'
    ? (settings?.button_ar as string) || 'أنشئ دعوتك مجاناً'
    : (settings?.button_en as string) || 'Create Your Invitation Free';

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 gold-gradient opacity-90" />
      <div className="absolute inset-0 pattern-subtle" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-charcoal mb-4">{title}</h2>
          <p className="text-charcoal/70 text-lg mb-8">{subtitle}</p>
          <Link href="/register">
            <Button size="lg" variant="secondary">{buttonText}</Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
