'use client';

import { motion } from 'framer-motion';
import type { InvitationTemplate } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { cn } from '@/lib/utils/cn';

interface InvitationCardProps {
  template: InvitationTemplate;
  locale: Locale;
  index?: number;
}

export function InvitationCard({ template, locale, index = 0 }: InvitationCardProps) {
  const theme = template.theme_config;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group"
    >
      <div className={cn(
        'relative aspect-[3/4] rounded-2xl overflow-hidden border border-border',
        'hover:border-gold/40 hover:shadow-xl transition-all duration-300'
      )}>
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-6"
          style={{ backgroundColor: theme?.background || '#F8F4EC' }}
        >
          <div
            className="w-16 h-0.5 mb-4"
            style={{ backgroundColor: theme?.primaryColor || '#C9A227' }}
          />
          <p className="text-sm opacity-60 mb-2" style={{ color: theme?.secondaryColor }}>
            {locale === 'ar' ? 'دعوة' : 'Invitation'}
          </p>
          <h3
            className="font-bold text-lg text-center"
            style={{ color: theme?.primaryColor || '#C9A227' }}
          >
            {getLocalizedField(template, 'name', locale)}
          </h3>
          <div
            className="w-16 h-0.5 mt-4"
            style={{ backgroundColor: theme?.primaryColor || '#C9A227' }}
          />
        </div>
        <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/10 transition-colors" />
      </div>
      <p className="mt-3 font-medium text-center text-sm">
        {getLocalizedField(template, 'name', locale)}
      </p>
    </motion.div>
  );
}
