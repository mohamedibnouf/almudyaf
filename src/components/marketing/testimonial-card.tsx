'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import type { Testimonial } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';

interface TestimonialCardProps {
  testimonial: Testimonial;
  locale: Locale;
  index?: number;
}

export function TestimonialCard({ testimonial, locale, index = 0 }: TestimonialCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="p-6 rounded-2xl bg-card border border-border hover:border-gold/30 transition-colors"
    >
      <div className="flex gap-1 mb-4">
        {Array.from({ length: testimonial.rating }).map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-gold text-gold" />
        ))}
      </div>
      <p className="text-muted-foreground mb-6 leading-relaxed">
        &ldquo;{getLocalizedField(testimonial, 'content', locale)}&rdquo;
      </p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
          <span className="text-gold font-semibold">{testimonial.name.charAt(0)}</span>
        </div>
        <div>
          <p className="font-semibold text-sm">{testimonial.name}</p>
          {testimonial.role && (
            <p className="text-xs text-muted-foreground">{testimonial.role}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
