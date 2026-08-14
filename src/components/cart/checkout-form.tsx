'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useCart } from '@/components/cart/cart-provider';
import { placeOrder } from '@/lib/actions/actions';
import { formatSar, priceLine, summarizeLines } from '@/lib/commerce/pricing';
import type { Order, PickupSlot, Product } from '@/types/database';

export function CheckoutForm({
  products,
  slots,
}: {
  products: Product[];
  slots: PickupSlot[];
}) {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const router = useRouter();
  const { items, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('محمد أحمد');
  const [phone, setPhone] = useState('0544441752');
  const [email, setEmail] = useState('');
  const [pickupDate, setPickupDate] = useState(slots[0]?.slot_date || '2026-08-20');
  const [pickupTime, setPickupTime] = useState(slots[0]?.start_time.slice(0, 5) || '16:00');
  const [slotId, setSlotId] = useState(slots[0]?.id || '');
  const [returnDate, setReturnDate] = useState('2026-08-22');
  const [returnTime, setReturnTime] = useState('16:00');

  const priced = items.map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) return null;
    const line = priceLine(product, item);
    if ('error' in line) return null;
    return line;
  }).filter((line) => line !== null);
  const totals = summarizeLines(priced);
  const hasRental = totals.orderType !== 'purchase';

  const onSlotChange = (id: string) => {
    setSlotId(id);
    const slot = slots.find((entry) => entry.id === id);
    if (slot) {
      setPickupDate(slot.slot_date);
      setPickupTime(slot.start_time.slice(0, 5));
    }
  };

  const onSubmit = async () => {
    setLoading(true);
    const result = await placeOrder({
      customerName: name,
      customerPhone: phone,
      customerEmail: email,
      pickupDate,
      pickupTime,
      pickupSlotId: slotId,
      returnDate: hasRental ? returnDate : undefined,
      returnTime: hasRental ? returnTime : undefined,
      items: items.map((item) => ({
        productId: item.productId,
        itemType: item.itemType,
        quantity: item.quantity,
        rentalStartDate: item.rentalStartDate,
        rentalEndDate: item.rentalEndDate,
      })),
    });
    setLoading(false);
    if (result.error) {
      toast.error(result.error === 'quantity-unavailable'
        ? (locale === 'ar' ? 'الكمية المطلوبة غير متاحة في الفترة المحددة.' : result.error)
        : result.error);
      return;
    }
    const order = result.data as Order | undefined;
    clear();
    if (order?.order_number) {
      router.push(`/checkout/confirmation?order=${order.order_number}`);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border bg-card p-5 space-y-3">
        <h2 className="font-semibold">{t('stepCustomer')}</h2>
        <Input label={t('name')} value={name} onChange={(event) => setName(event.target.value)} />
        <Input label={t('phone')} value={phone} onChange={(event) => setPhone(event.target.value)} dir="ltr" />
        <Input label={t('email')} value={email} onChange={(event) => setEmail(event.target.value)} dir="ltr" />
      </section>
      <section className="rounded-3xl border border-border bg-card p-5 space-y-3">
        <h2 className="font-semibold">{t('stepType')}</h2>
        <p className="text-sm text-gold">{totals.orderType}</p>
      </section>
      <section className="rounded-3xl border border-border bg-card p-5 space-y-3">
        <h2 className="font-semibold">{t('stepPickup')}</h2>
        <Input label={t('pickupDate')} type="date" value={pickupDate} onChange={(event) => setPickupDate(event.target.value)} />
        <Input label={t('pickupTime')} type="time" value={pickupTime} onChange={(event) => setPickupTime(event.target.value)} />
        <Select label={locale === 'ar' ? 'نافذة الاستلام' : 'Pickup slot'} value={slotId} onChange={(event) => onSlotChange(event.target.value)}>
          {slots.map((slot) => (
            <option key={slot.id} value={slot.id}>{slot.slot_date} · {slot.start_time.slice(0, 5)}</option>
          ))}
        </Select>
      </section>
      {hasRental && (
        <section className="rounded-3xl border border-border bg-card p-5 space-y-3">
          <h2 className="font-semibold">{t('stepReturn')}</h2>
          <Input label={t('returnDate')} type="date" value={returnDate} onChange={(event) => setReturnDate(event.target.value)} />
          <Input label={t('returnTime')} type="time" value={returnTime} onChange={(event) => setReturnTime(event.target.value)} />
        </section>
      )}
      <section className="rounded-3xl border border-border bg-card p-5 space-y-2 text-sm">
        <h2 className="font-semibold mb-2">{t('stepReview')}</h2>
        <p className="flex justify-between"><span>{locale === 'ar' ? 'الإجمالي' : 'Total'}</span><span>{formatSar(totals.total, locale)}</span></p>
        <p className="text-gold pt-2">{t('payOnPickup')}</p>
        <p className="text-muted-foreground">{t('salesConfirm')}</p>
        <Button className="w-full mt-3" loading={loading} onClick={onSubmit} disabled={items.length === 0}>{t('place')}</Button>
      </section>
    </div>
  );
}
