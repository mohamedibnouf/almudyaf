'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Star } from 'lucide-react';
import type { Product } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { formatSar } from '@/lib/commerce/pricing';
import { ProductVisual } from '@/components/shop/product-visual';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

export function ProductCard({ product }: { product: Product }) {
  const t = useTranslations('product');
  const locale = useLocale() as Locale;
  const both = product.rental_enabled && product.purchase_enabled;
  const badge = both ? t('both') : product.rental_enabled ? t('rental') : t('purchase');

  return (
    <article className="group rounded-3xl border border-border bg-card p-3 shadow-sm transition-all hover:border-gold/30 hover:shadow-lg hover:shadow-gold/5">
      <div className="relative">
        <ProductVisual product={product} className="aspect-[4/3]" />
        <span className="absolute top-3 start-3 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-gold border border-gold/20">
          {badge}
        </span>
      </div>
      <div className="p-3 space-y-2">
        <p className="text-xs text-muted-foreground">
          {product.product_categories ? getLocalizedField(product.product_categories, 'name', locale) : ''}
        </p>
        <h3 className="font-semibold leading-snug">
          {getLocalizedField(product, 'name', locale)}
        </h3>
        {product.rating != null && (
          <p className="flex items-center gap-1 text-xs text-gold">
            <Star className="h-3.5 w-3.5 fill-gold" />
            {product.rating.toFixed(1)}
          </p>
        )}
        <div className="text-sm space-y-1">
          {product.rental_enabled && product.rental_price != null && (
            <p>
              <span className="text-muted-foreground">{t('rental')}: </span>
              <span className="font-medium">{formatSar(product.rental_price, locale)} / {t('unit')}</span>
            </p>
          )}
          {product.purchase_enabled && product.purchase_price != null && (
            <p>
              <span className="text-muted-foreground">{t('purchase')}: </span>
              <span className="font-medium">{formatSar(product.purchase_price, locale)} / {t('unit')}</span>
            </p>
          )}
        </div>
        <Link href={`/products/${product.slug}`} className="block pt-1">
          <Button variant="outline" className={cn('w-full')} size="sm">{t('view')}</Button>
        </Link>
      </div>
    </article>
  );
}
