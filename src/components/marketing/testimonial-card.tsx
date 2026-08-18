import type { Testimonial } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';

interface TestimonialCardProps {
  testimonial: Testimonial;
  locale: Locale;
  index?: number;
}

export function TestimonialCard({ testimonial, locale }: TestimonialCardProps) {
  return (
    <div className="ds-card p-6">
      {testimonial.rating > 0 && (
        <p className="text-sm text-gold-dark mb-3">{testimonial.rating.toFixed(1)}</p>
      )}
      <p className="text-muted-foreground mb-6 leading-relaxed">
        &ldquo;{getLocalizedField(testimonial, 'content', locale)}&rdquo;
      </p>
      <div>
        <p className="font-semibold text-sm">{testimonial.name}</p>
        {testimonial.role && (
          <p className="text-xs text-muted-foreground">{testimonial.role}</p>
        )}
      </div>
    </div>
  );
}
