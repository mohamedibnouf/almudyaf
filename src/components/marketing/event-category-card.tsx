'use client';

import { motion } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import type { EventCategory } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { cn } from '@/lib/utils/cn';

interface EventCategoryCardProps {
  category: EventCategory;
  locale: Locale;
  index?: number;
}

export function EventCategoryCard({ category, locale, index = 0 }: EventCategoryCardProps) {
  const IconComponent = (LucideIcons as Record<string, React.ComponentType<{ className?: string }>>)[
    toPascalCase(category.icon || 'sparkles')
  ] || LucideIcons.Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group"
    >
      <div className={cn(
        'relative p-6 rounded-2xl bg-card border border-border',
        'hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5',
        'transition-all duration-300 cursor-pointer'
      )}>
        <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-4 group-hover:bg-gold/20 transition-colors">
          <IconComponent className="w-6 h-6 text-gold" />
        </div>
        <h3 className="font-semibold text-lg mb-2">
          {getLocalizedField(category, 'name', locale)}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {getLocalizedField(category, 'description', locale)}
        </p>
      </div>
    </motion.div>
  );
}

function toPascalCase(str: string): string {
  return str.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}
