import Image from 'next/image';
import { ProductVisual } from '@/components/catalog/product-visual';
import type { Product } from '@/types/database';
import type { Locale } from '@/config/site';
import { cn } from '@/lib/utils/cn';

export function ProductMedia({
  product,
  className,
  locale = 'ar',
  priority = false,
}: {
  product: Product;
  className?: string;
  locale?: Locale;
  priority?: boolean;
}) {
  const src = product.images[0];
  if (!src) {
    return <ProductVisual product={product} className={className} locale={locale} />;
  }
  return (
    <div className={cn('relative overflow-hidden bg-warm-sand', className)}>
      <Image
        src={src}
        alt={locale === 'ar' ? product.name_ar : product.name_en}
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className="object-cover"
        priority={priority}
        unoptimized
      />
    </div>
  );
}
