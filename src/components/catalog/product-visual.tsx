import type { Product } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { cn } from '@/lib/utils/cn';
import { BrandMark } from '@/components/ds/brand-mark';

export function ProductVisual({
  product,
  className,
  locale = 'ar',
}: {
  product: Product;
  className?: string;
  locale?: Locale;
}) {
  const category = product.product_categories
    ? getLocalizedField(product.product_categories, 'name', locale)
    : '';
  const name = getLocalizedField(product, 'name', locale);

  return (
    <div className={cn('ds-product-fallback relative overflow-hidden flex flex-col justify-between p-5', className)}>
      <div className="flex items-center gap-2">
        <BrandMark size="sm" />
        <p className="ds-caption text-gold-dark">{locale === 'ar' ? 'المضياف' : 'Almudyaf'}</p>
      </div>
      <div className="relative">
        <p className="text-2xl md:text-3xl font-bold text-charcoal/15 leading-none mb-3">ALMUDYAF</p>
        <p className="text-base font-semibold text-charcoal leading-snug line-clamp-2">{category || name}</p>
      </div>
    </div>
  );
}
