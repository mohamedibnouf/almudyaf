'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';
import type { Product } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/components/providers/cart-provider';
import { rentalDatesAreValid } from '@/lib/domain/cart/rules';
import { rentalDays } from '@/lib/utils/money';
import { FAVORITES_STORAGE_KEY } from '@/lib/demo/constants';

function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function dayAfter(start: string) {
  const date = new Date(`${start}T00:00:00`);
  date.setDate(date.getDate() + 2);
  return date.toISOString().slice(0, 10);
}

export function RentalAddToCart({
  product,
  initialStart,
  initialEnd,
}: {
  product: Product;
  initialStart?: string;
  initialEnd?: string;
}) {
  const t = useTranslations('product');
  const tc = useTranslations('common');
  const te = useTranslations('errors');
  const { addRentalItem, saleItems } = useCart();
  const defaultStart = initialStart && rentalDatesAreValid(initialStart, initialEnd || '') ? initialStart : tomorrow();
  const defaultEnd =
    initialEnd && rentalDatesAreValid(defaultStart, initialEnd) ? initialEnd : dayAfter(defaultStart);
  const [quantity, setQuantity] = useState(product.minimum_rental_quantity || 1);
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<{ ok: boolean; message?: string } | null>(null);
  const [saved, setSaved] = useState(false);

  const datesValid = rentalDatesAreValid(startDate, endDate);
  const minQty = product.minimum_rental_quantity || 1;
  const duration = datesValid ? rentalDays(startDate, endDate) : 0;
  const canAdd = useMemo(
    () => datesValid && quantity >= minQty && availability?.ok === true,
    [datesValid, quantity, minQty, availability]
  );

  async function checkAvailability() {
    if (!datesValid) {
      setAvailability({ ok: false, message: 'invalidRentalDates' });
      return;
    }
    if (quantity < minQty) {
      setAvailability({ ok: false, message: 'invalidQuantity' });
      return;
    }
    setChecking(true);
    try {
      const response = await fetch('/api/v1/inventory/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          quantity,
          startDate,
          endDate,
          offeringType: 'rental',
        }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string; message?: string };
      if (!response.ok || data.ok === false) {
        setAvailability({ ok: false, message: data.error || data.message || 'rentalUnavailable' });
        return;
      }
      setAvailability({ ok: true });
    } catch {
      setAvailability({ ok: false, message: 'networkFailure' });
    } finally {
      setChecking(false);
    }
  }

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
    if (!canAdd) {
      toast.error(te(availability?.message || 'rentalUnavailable'));
      return;
    }
    const result = addRentalItem(
      { productId: product.id, quantity, startDate, endDate },
      saleItems.length > 0
    );
    if (!result.ok) {
      toast.error(te('mixedOrder'));
      return;
    }
    toast.success(t('added'));
    if (result.separateNotice) toast.message(te('separateCarts'));
  }

  const steps = [t('rentalFlow1'), t('rentalFlow2'), t('rentalFlow3'), t('rentalFlow4'), t('rentalFlow5')];

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <p className="text-sm text-muted-foreground sm:hidden">{t('rentalHint')}</p>
      <div className="hidden sm:block">
        <p className="text-sm font-medium mb-3">{t('rentalFlowTitle')}</p>
        <ol className="grid grid-cols-5 gap-1.5 text-center">
          {steps.map((step, index) => (
            <li key={step} className="rounded-xl bg-card px-1 py-2">
              <p className="text-[10px] text-gold-dark font-semibold">{index + 1}</p>
              <p className="text-[10px] leading-tight mt-1">{step}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label={t('startDate')}
          type="date"
          min={tomorrow()}
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setAvailability(null);
          }}
        />
        <Input
          label={t('endDate')}
          type="date"
          min={startDate}
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setAvailability(null);
          }}
        />
      </div>
      {datesValid && (
        <p className="text-sm text-muted-foreground">
          {t('duration')}: {duration} {t('days')}
        </p>
      )}
      <Input
        label={tc('quantity')}
        type="number"
        min={minQty}
        value={quantity}
        onChange={(e) => {
          setQuantity(Number(e.target.value));
          setAvailability(null);
        }}
      />
      <p className="text-xs text-muted-foreground">{t('minQty')}: {minQty}</p>
      {!datesValid && <p className="text-sm text-error">{te('invalidRentalDates')}</p>}
      {availability && (
        <div className={availability.ok ? 'text-success' : 'text-error'}>
          <p className="text-sm font-medium">
            {availability.ok
              ? t('availableForEvent')
              : availability.message === 'rentalUnavailable' || availability.message === 'quantityUnavailable'
                ? t('unavailablePeriod')
                : te(availability.message || 'rentalUnavailable')}
          </p>
          {!availability.ok && (
            <Button
              type="button"
              variant="outline"
              className="mt-2"
              onClick={() => setAvailability(null)}
            >
              {t('tryAnotherPeriod')}
            </Button>
          )}
        </div>
      )}
      <div className="flex gap-3">
        {canAdd ? (
          <Button type="submit" className="flex-1">{t('addToCart')}</Button>
        ) : (
          <Button type="button" className="flex-1" loading={checking} onClick={checkAvailability}>
            {t('checkAvailability')}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={toggleFavorite} aria-label={t('favorite')}>
          <Heart className={`w-4 h-4 ${saved ? 'fill-gold text-gold' : ''}`} />
        </Button>
      </div>
    </form>
  );
}
