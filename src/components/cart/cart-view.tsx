'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useCart } from '@/components/providers/cart-provider';
import { Button } from '@/components/ui/button';
import { formatSar } from '@/lib/utils/money';
import { calculateLineSubtotal, calculateTotals } from '@/lib/domain/orders/totals';
import { ListSkeleton } from '@/components/catalog/skeletons';
import { ProductMedia } from '@/components/catalog/product-media';
import type { Locale } from '@/config/site';
import type { Product } from '@/types/database';

export function CartView() {
  const t = useTranslations('cart');
  const te = useTranslations('errors');
  const locale = useLocale() as Locale;
  const {
    saleItems,
    rentalItems,
    updateSaleQuantity,
    updateRentalQuantity,
    removeSaleItem,
    removeRentalItem,
  } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const ids = useMemo(
    () => [...saleItems.map((item) => item.productId), ...rentalItems.map((item) => item.productId)],
    [saleItems, rentalItems]
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (ids.length === 0) {
        if (!cancelled) {
          setProducts([]);
          setLoading(false);
          setFailed(false);
        }
        return;
      }
      setLoading(true);
      try {
        const response = await fetch(`/api/v1/products?ids=${ids.join(',')}`);
        if (!response.ok) throw new Error('network');
        const data = (await response.json()) as { items: Product[] };
        if (!cancelled) {
          setProducts(data.items || []);
          setFailed(false);
        }
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [ids]);

  const saleRows = saleItems.map((line) => {
    const product = products.find((item) => item.id === line.productId);
    const unit = product?.purchase_price || 0;
    return { line, product, unit, ...calculateLineSubtotal(unit, line.quantity, 'sale') };
  });
  const rentalRows = rentalItems.map((line) => {
    const product = products.find((item) => item.id === line.productId);
    const unit = product?.rental_price || 0;
    return {
      line,
      product,
      unit,
      ...calculateLineSubtotal(unit, line.quantity, 'rental', line.startDate, line.endDate),
    };
  });
  const saleTotals = calculateTotals(saleRows.map((row) => ({ itemType: 'sale' as const, subtotal: row.subtotal })));
  const rentalTotals = calculateTotals(rentalRows.map((row) => ({ itemType: 'rental' as const, subtotal: row.subtotal })));

  if (loading) return <ListSkeleton />;
  if (failed) {
    return (
      <div className="text-center py-16">
        <p className="text-error mb-4">{te('networkFailure')}</p>
        <Button type="button" onClick={() => window.location.reload()}>{te('tryAgain')}</Button>
      </div>
    );
  }

  if (saleItems.length === 0 && rentalItems.length === 0) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold mb-2">{t('empty')}</h1>
        <p className="text-muted-foreground mb-6">{t('emptyDesc')}</p>
        <div className="flex justify-center gap-3">
          <Link href="/sale"><Button>{t('shopSale')}</Button></Link>
          <Link href="/rental"><Button variant="secondary">{t('shopRental')}</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="ds-h1">{t('title')}</h1>
      {saleItems.length > 0 && rentalItems.length > 0 && (
        <p className="rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm">{te('separateCarts')}</p>
      )}
      <div className="grid lg:grid-cols-2 gap-8">
        {saleItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-semibold text-xl">{t('saleCart')}</h2>
            <div className="ds-card divide-y divide-border overflow-hidden">
              {saleRows.map(({ line, product, unit, subtotal }) => (
                <div key={line.productId} className="p-4 flex gap-4">
                  {product && (
                    <div className="relative w-20 h-24 shrink-0 overflow-hidden rounded-xl">
                      <ProductMedia product={product} locale={locale} className="w-full h-full" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <p className="font-medium">{locale === 'ar' ? product?.name_ar : product?.name_en}</p>
                    <p className="text-sm text-muted-foreground">{t('unit')}: {formatSar(unit, locale)}</p>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min={1}
                        value={line.quantity}
                        aria-label={t('unit')}
                        onChange={(e) => updateSaleQuantity(line.productId, Number(e.target.value))}
                        className="w-20 min-h-11 rounded-xl border border-border px-3 py-2 bg-background"
                      />
                      <p className="flex-1 font-semibold">{formatSar(subtotal, locale)}</p>
                      <button className="text-sm text-error min-h-11 px-2" onClick={() => removeSaleItem(line.productId)}>
                        {t('remove')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="ds-card p-5 space-y-2">
              <p className="text-xs text-muted-foreground">{t('previewNote')}</p>
              <p className="flex justify-between"><span>{t('subtotal')}</span><span>{formatSar(saleTotals.subtotal, locale)}</span></p>
              <p className="flex justify-between"><span>{t('vat')}</span><span>{formatSar(saleTotals.vat, locale)}</span></p>
              <p className="flex justify-between font-bold"><span>{t('total')}</span><span>{formatSar(saleTotals.total, locale)}</span></p>
              <Link href="/checkout/sale"><Button className="w-full mt-2">{t('checkoutSale')}</Button></Link>
            </div>
          </section>
        )}
        {rentalItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-semibold text-xl">{t('rentalCart')}</h2>
            <div className="ds-card divide-y divide-border overflow-hidden">
              {rentalRows.map(({ line, product, unit, days, subtotal }) => (
                <div key={`${line.productId}-${line.startDate}-${line.endDate}`} className="p-4 flex gap-4">
                  {product && (
                    <div className="relative w-20 h-24 shrink-0 overflow-hidden rounded-xl">
                      <ProductMedia product={product} locale={locale} className="w-full h-full" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <p className="font-medium">{locale === 'ar' ? product?.name_ar : product?.name_en}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('unit')}: {formatSar(unit, locale)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('period')}: {line.startDate} → {line.endDate}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('duration')}: {days} {t('days')}
                    </p>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={(e) => updateRentalQuantity(line.productId, line.startDate, line.endDate, Number(e.target.value))}
                        className="w-20 min-h-11 rounded-xl border border-border px-3 py-2 bg-background"
                      />
                      <p className="flex-1 font-semibold">{formatSar(subtotal, locale)}</p>
                      <button
                        className="text-sm text-error min-h-11 px-2"
                        onClick={() => removeRentalItem(line.productId, line.startDate, line.endDate)}
                      >
                        {t('remove')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="ds-card p-5 space-y-2">
              <p className="text-xs text-muted-foreground">{t('previewNote')}</p>
              <p className="flex justify-between"><span>{t('subtotal')}</span><span>{formatSar(rentalTotals.subtotal, locale)}</span></p>
              <p className="flex justify-between"><span>{t('deposit')}</span><span>{formatSar(rentalTotals.deposit, locale)}</span></p>
              <p className="flex justify-between"><span>{t('vat')}</span><span>{formatSar(rentalTotals.vat, locale)}</span></p>
              <p className="flex justify-between font-bold"><span>{t('total')}</span><span>{formatSar(rentalTotals.total, locale)}</span></p>
              <Link href="/checkout/rental"><Button className="w-full mt-2">{t('checkoutRental')}</Button></Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
