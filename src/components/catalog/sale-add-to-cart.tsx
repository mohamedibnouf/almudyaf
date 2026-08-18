'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';
import type { Product } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/components/providers/cart-provider';
import { FAVORITES_STORAGE_KEY } from '@/lib/demo/constants';

export function SaleAddToCart({ product, available }: { product: Product; available: number }) {
  const t = useTranslations('product');
  const tc = useTranslations('common');
  const te = useTranslations('errors');
  const { addSaleItem, rentalItems } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [saved, setSaved] = useState(false);

  const canSubmit = useMemo(() => quantity >= 1 && quantity <= available && available > 0, [quantity, available]);

  function toggleFavorite() {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const ids: string[] = raw ? JSON.parse(raw) as string[] : [];
    const next = ids.includes(product.id) ? ids.filter((id) => id !== product.id) : [...ids, product.id];
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    setSaved(next.includes(product.id));
    toast.success(t('favorite'));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) {
      toast.error(available <= 0 ? te('outOfStock') : te('invalidQuantity'));
      return;
    }
    const result = addSaleItem({ productId: product.id, quantity }, rentalItems.length > 0);
    if (!result.ok) {
      toast.error(te('mixedOrder'));
      return;
    }
    toast.success(t('added'));
    if (result.separateNotice) toast.message(te('separateCarts'));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Input
        label={tc('quantity')}
        type="number"
        min={1}
        max={Math.max(available, 1)}
        value={quantity}
        onChange={(e) => setQuantity(Number(e.target.value))}
      />
      <div className="flex gap-3">
        <Button type="submit" className="flex-1" disabled={!canSubmit}>{t('addToCart')}</Button>
        <Button type="button" variant="outline" onClick={toggleFavorite} aria-label={t('favorite')}>
          <Heart className={`w-4 h-4 ${saved ? 'fill-gold text-gold' : ''}`} />
        </Button>
      </div>
    </form>
  );
}
