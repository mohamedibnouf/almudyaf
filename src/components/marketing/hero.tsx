'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLocale } from 'next-intl';

interface HeroProps {
  settings?: Record<string, unknown>;
}

export function Hero({ settings }: HeroProps) {
  const t = useTranslations('hero');
  const locale = useLocale();
  const Arrow = locale === 'ar' ? ArrowLeft : ArrowRight;

  const title = (settings?.title_ar as string) || t('title');
  const subtitle = (settings?.subtitle_ar as string) || t('subtitle');

  return (
    <section className="relative min-h-[90vh] flex items-center pt-16 overflow-hidden pattern-subtle">
      <div className="absolute inset-0 bg-gradient-to-b from-gold/5 via-transparent to-background" />
      <div className="absolute top-20 start-10 w-72 h-72 bg-gold/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 end-10 w-96 h-96 bg-sand/20 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 text-gold text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              {t('badge')}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
          >
            {locale === 'ar' ? title : (settings?.title_en as string) || t('title')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            {locale === 'ar' ? subtitle : (settings?.subtitle_en as string) || t('subtitle')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/register">
              <Button size="lg" className="gap-2">
                {t('ctaPrimary')}
                <Arrow className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/#designs">
              <Button variant="outline" size="lg">{t('ctaSecondary')}</Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
