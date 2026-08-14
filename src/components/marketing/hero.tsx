'use client';

import { motion } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowLeft, ArrowRight } from 'lucide-react';

interface HeroProps {
  settings?: Record<string, unknown>;
}

export function Hero({ settings }: HeroProps) {
  const t = useTranslations('hero');
  const locale = useLocale();
  const Arrow = locale === 'ar' ? ArrowLeft : ArrowRight;
  const title = locale === 'ar'
    ? (settings?.title_ar as string) || t('title')
    : (settings?.title_en as string) || t('title');
  const subtitle = locale === 'ar'
    ? (settings?.subtitle_ar as string) || t('subtitle')
    : (settings?.subtitle_en as string) || t('subtitle');

  return (
    <section className="relative min-h-[88vh] flex items-center pt-16 overflow-hidden pattern-subtle">
      <div className="absolute inset-0 bg-gradient-to-b from-gold/5 via-transparent to-background" />
      <div className="absolute top-24 start-8 w-72 h-72 bg-gold/10 rounded-full blur-3xl" />
      <div className="absolute bottom-16 end-8 w-96 h-96 bg-sand/25 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 text-gold text-sm font-medium mb-6"
          >
            <Sparkles className="w-4 h-4" />
            {t('badge')}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold leading-tight mb-6"
          >
            {title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed"
          >
            {subtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/products">
              <Button size="lg" className="gap-2">
                {t('ctaPrimary')}
                <Arrow className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/products?operation=rental">
              <Button variant="outline" size="lg">{t('ctaSecondary')}</Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
