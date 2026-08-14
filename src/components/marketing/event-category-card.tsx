'use client';

import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';
import type { EventCategory } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { LucideIconView } from '@/lib/utils/icons';
import { cn } from '@/lib/utils/cn';

interface EventCategoryCardProps {
  category: EventCategory;
  locale: Locale;
  index?: number;
}

export function EventCategoryCard({ category, locale, index = 0 }: EventCategoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group"
    >
      <Link href={`/products?event=${category.slug}`} className="block">
      <div className={cn(
        'relative p-6 rounded-2xl bg-card border border-border',
        'hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5',
        'transition-all duration-300 cursor-pointer'
      )}>
        <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-4 group-hover:bg-gold/20 transition-colors">
          <LucideIconView name={category.icon} className="w-6 h-6 text-gold" />
        </div>
        <h3 className="font-semibold text-lg mb-2">
          {getLocalizedField(category, 'name', locale)}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {getLocalizedField(category, 'description', locale)}
        </p>
      </div>
      </Link>
    </motion.div>
  );
}
