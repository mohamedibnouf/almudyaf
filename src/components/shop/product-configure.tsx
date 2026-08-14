'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import type { Locale } from '@/config/site';
import type { OrderItemType, Product } from '@/types/database';
import { ProductVisual } from '@/components/shop/product-visual';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/components/cart/cart-provider';
import { formatSar } from '@/lib/commerce/pricing';
import { FavoriteButton } from '@/components/shop/favorite-button';

export function ProductConfigure({
  product,
  available,
  locale,
}: {
  product: Product;
  available: number;
  locale: Locale;
}) {
  const t = useTranslations('product');
  const { addItem } = useCart();
  const defaultType: OrderItemType = product.rental_enabled ? 'rental' : 'purchase';
  const [itemType, setItemType] = useState<OrderItemType>(defaultType);
  const [quantity, setQuantity] = useState(product.minimum_rental_quantity);
  const [start, setStart] = useState('2026-08-20');
  const [end, setEnd] = useState('2026-08-22');

  const canRent = product.rental_enabled;
  const canBuy = product.purchase_enabled;

  const insufficient = useMemo(() => quantity > available, [quantity, available]);

  const onAdd = () => {
    if (insufficient) {
      toast.error(t('unavailableQty'));
      return;
    }
    addItem({
      productId: product.id,
      itemType,
      quantity,
      rentalStartDate: itemType === 'rental' ? start : undefined,
      rentalEndDate: itemType === 'rental' ? end : undefined,
    });
    toast.success(locale === 'ar' ? 'أُضيف إلى السلة' : 'Added to cart');
  };

  return (
    <div className="space-y-5">
      <ProductVisual product={product} className="aspect-[4/3]" />
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{t('stock')}: {available}</p>
        <FavoriteButton productId={product.id} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {canRent && (
          <button
            type="button"
            onClick={() => setItemType('rental')}
            className={`rounded-xl border py-2 text-sm ${itemType === 'rental' ? 'border-gold bg-gold/10 text-gold' : 'border-border'}`}
          >
            {t('rental')} {product.rental_price != null ? formatSar(product.rental_price, locale) : ''}
          </button>
        )}
        {canBuy && (
          <button
            type="button"
            onClick={() => setItemType('purchase')}
            className={`rounded-xl border py-2 text-sm ${itemType === 'purchase' ? 'border-gold bg-gold/10 text-gold' : 'border-border'}`}
          >
            {t('purchase')} {product.purchase_price != null ? formatSar(product.purchase_price, locale) : ''}
          </button>
        )}
      </div>
      <Input label={t('quantity')} type="number" min={1} value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
      {itemType === 'rental' && (
        <div className="grid sm:grid-cols-2 gap-3">
          <Input label={t('start')} type="date" value={start} onChange={(event) => setStart(event.target.value)} />
          <Input label={t('end')} type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
        </div>
      )}
      {insufficient && <p className="text-sm text-error">{t('unavailableQty')}</p>}
      <p className="text-xs text-muted-foreground">{t('pickupInfo')}</p>
      {itemType === 'rental' && <p className="text-xs text-muted-foreground">{t('returnInfo')}</p>}
      <Button className="w-full" onClick={onAdd}>{t('addToCart')}</Button>
    </div>
  );
}
