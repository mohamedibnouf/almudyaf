'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useCart } from '@/components/cart/cart-provider';
import { Button } from '@/components/ui/button';
import { formatSar, priceLine, summarizeLines } from '@/lib/commerce/pricing';
import type { Product } from '@/types/database';

export function CartView({ products }: { products: Product[] }) {
  const t = useTranslations('cart');
  const locale = useLocale();
  const { items, updateQuantity, removeItem } = useCart();

  const priced = items.map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) return null;
    const line = priceLine(product, item);
    if ('error' in line) return null;
    return { item, product, line };
  }).filter((entry) => entry !== null);

  const totals = summarizeLines(priced.map((entry) => entry.line));
  const rental = priced.filter((entry) => entry.line.itemType === 'rental');
  const purchase = priced.filter((entry) => entry.line.itemType === 'purchase');

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card p-10 text-center">
        <p className="font-medium mb-2">{t('empty')}</p>
        <p className="text-muted-foreground mb-6">{t('emptyDesc')}</p>
        <Link href="/products"><Button>{locale === 'ar' ? 'تصفح المنتجات' : 'Browse products'}</Button></Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8">
      <div className="space-y-8">
        {rental.length > 0 && (
          <section>
            <h2 className="font-semibold text-gold mb-3">{t('rentalItems')}</h2>
            <div className="rounded-3xl border border-border bg-card divide-y divide-border">
              {rental.map(({ item, product, line }) => (
                <div key={item.id} className="p-4 flex justify-between gap-4">
                  <div>
                    <p className="font-medium">{locale === 'ar' ? product.name_ar : product.name_en}</p>
                    <p className="text-xs text-muted-foreground">{item.rentalStartDate} → {item.rentalEndDate} · {line.rentalDays} {locale === 'ar' ? 'يوم' : 'days'}</p>
                    <p className="text-sm mt-1">{formatSar(line.subtotal, locale)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" min={1} value={item.quantity} onChange={(event) => updateQuantity(item.id, Number(event.target.value))} className="w-16 rounded-xl border border-border px-2 py-1" />
                    <button type="button" className="text-error text-sm" onClick={() => removeItem(item.id)}>{locale === 'ar' ? 'حذف' : 'Remove'}</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {purchase.length > 0 && (
          <section>
            <h2 className="font-semibold text-gold mb-3">{t('purchaseItems')}</h2>
            <div className="rounded-3xl border border-border bg-card divide-y divide-border">
              {purchase.map(({ item, product, line }) => (
                <div key={item.id} className="p-4 flex justify-between gap-4">
                  <div>
                    <p className="font-medium">{locale === 'ar' ? product.name_ar : product.name_en}</p>
                    <p className="text-sm mt-1">{formatSar(line.subtotal, locale)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" min={1} value={item.quantity} onChange={(event) => updateQuantity(item.id, Number(event.target.value))} className="w-16 rounded-xl border border-border px-2 py-1" />
                    <button type="button" className="text-error text-sm" onClick={() => removeItem(item.id)}>{locale === 'ar' ? 'حذف' : 'Remove'}</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      <aside className="rounded-3xl border border-border bg-card p-5 h-fit space-y-2 text-sm">
        <p className="flex justify-between"><span>{t('rentalSubtotal')}</span><span>{formatSar(totals.rentalSubtotal, locale)}</span></p>
        <p className="flex justify-between"><span>{t('purchaseSubtotal')}</span><span>{formatSar(totals.purchaseSubtotal, locale)}</span></p>
        <p className="flex justify-between"><span>{t('deposit')}</span><span>{formatSar(totals.deposit, locale)}</span></p>
        <p className="flex justify-between"><span>{t('vat')}</span><span>{formatSar(totals.vat, locale)}</span></p>
        <p className="flex justify-between font-semibold text-base pt-2 border-t border-border"><span>{t('total')}</span><span>{formatSar(totals.total, locale)}</span></p>
        <Link href="/checkout" className="block pt-3"><Button className="w-full">{t('checkout')}</Button></Link>
      </aside>
    </div>
  );
}
