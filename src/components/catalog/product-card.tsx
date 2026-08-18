'use client';

import { useTranslations, useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Link } from '@/i18n/routing';
import type { OfferingType, Product } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { formatSar } from '@/lib/utils/money';
import { ProductMedia } from '@/components/catalog/product-media';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { useCart } from '@/components/providers/cart-provider';

export function ProductCard({
  product,
  channel,
  startDate,
  endDate,
}: {
  product: Product;
  channel: OfferingType;
  startDate?: string;
  endDate?: string;
}) {
  const t = useTranslations('product');
  const te = useTranslations('errors');
  const locale = useLocale() as Locale;
  const { addSaleItem, rentalItems } = useCart();
  const name = getLocalizedField(product, 'name', locale);
  const category = product.product_categories
    ? getLocalizedField(product.product_categories, 'name', locale)
    : '';
  const description = getLocalizedField(product, 'description', locale);
  const dateQuery =
    channel === 'rental' && startDate && endDate
      ? `?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`
      : '';
  const href = `/${channel}/${product.slug}${dateQuery}`;
  const price = channel === 'rental' ? product.rental_price : product.purchase_price;
  const badge = product.is_new ? t('new') : null;
  const rentalUnit = product.rental_period_type === 'event' ? t('unitOccasion') : t('unitDay');

  function addSale(e: React.MouseEvent) {
    e.preventDefault();
    const result = addSaleItem({ productId: product.id, quantity: 1 }, rentalItems.length > 0);
    if (!result.ok) {
      toast.error(te('mixedOrder'));
      return;
    }
    toast.success(t('added'));
    if (result.separateNotice) toast.message(te('separateCarts'));
  }

  return (
    <article className="ds-card group flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-card-hover">
      <Link href={href} className="block overflow-hidden">
        <div className="relative aspect-[4/5]">
          <ProductMedia
            product={product}
            locale={locale}
            className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
          />
          {badge && (
            <Badge tone="brand" className="absolute top-3 start-3 bg-charcoal text-off-white">
              {badge}
            </Badge>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4 gap-2">
        <span className="h-px w-8 bg-gold" aria-hidden />
        {category && <p className="ds-caption">{category}</p>}
        <Link href={href}>
          <h3 className="font-semibold leading-snug text-[15px]">{name}</h3>
        </Link>
        {description && (
          <p className="ds-small text-muted-foreground line-clamp-2">{description}</p>
        )}
        <p className="pt-1 mt-auto">
          <span className="font-semibold text-lg">{formatSar(price || 0, locale)}</span>
          {channel === 'rental' && (
            <span className="text-sm text-muted-foreground"> / {rentalUnit}</span>
          )}
        </p>
        {channel === 'sale' ? (
          <Button type="button" className="mt-2 w-full" onClick={addSale}>
            {t('addToCart')}
          </Button>
        ) : (
          <Link href={href} className={buttonVariants({ variant: 'dark', className: 'mt-2 w-full' })}>
            {t('checkAvailability')}
          </Link>
        )}
      </div>
    </article>
  );
}
