'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { toast } from 'sonner';
import { Store, Truck, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/components/providers/cart-provider';
import { saveDeliveryAddress, submitOrder } from '@/lib/actions/actions';
import { calculateLineSubtotal, calculateTotals } from '@/lib/domain/orders/totals';
import { resolveDeliveryFee } from '@/lib/domain/fulfillment/pricing';
import { formatSar } from '@/lib/utils/money';
import { getLocalizedField } from '@/lib/utils/locale';
import { ListSkeleton } from '@/components/catalog/skeletons';
import type { Locale } from '@/config/site';
import type { Branch, DeliveryAddress, FulfillmentMethod, OfferingType, PickupSlot, Product } from '@/types/database';
import type { RentalCartItem } from '@/lib/domain/cart/rules';
import { cn } from '@/lib/utils/cn';

interface CheckoutFormProps {
  channel: OfferingType;
  loggedIn: boolean;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export function CheckoutForm({
  channel,
  loggedIn,
  customerName = '',
  customerPhone = '',
  customerEmail = '',
}: CheckoutFormProps) {
  const t = useTranslations('checkout');
  const te = useTranslations('errors');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { saleItems, rentalItems, clearSale, clearRental } = useCart();
  const items = channel === 'sale' ? saleItems : rentalItems;

  const [loading, setLoading] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [slots, setSlots] = useState<PickupSlot[]>([]);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState(customerPhone);
  const [email, setEmail] = useState(customerEmail);
  const [method, setMethod] = useState<FulfillmentMethod>('pickup');
  const [branchId, setBranchId] = useState('');
  const [slotId, setSlotId] = useState('');
  const [addressId, setAddressId] = useState('');
  const [notes, setNotes] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: '',
    city: '',
    district: '',
    street: '',
    buildingNumber: '',
    additionalInformation: '',
    latitude: '',
    longitude: '',
  });
  const submitting = useRef(false);

  function checkoutRequestId(activeChannel: OfferingType) {
    const key = `almudyaf-checkout-${activeChannel}`;
    try {
      const existing = sessionStorage.getItem(key);
      if (existing) return existing;
      const id = crypto.randomUUID();
      sessionStorage.setItem(key, id);
      return id;
    } catch {
      return crypto.randomUUID();
    }
  }

  function clearCheckoutRequestId(activeChannel: OfferingType) {
    try {
      sessionStorage.removeItem(`almudyaf-checkout-${activeChannel}`);
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    const ids = items.map((item) => item.productId);
    Promise.all([
      ids.length
        ? fetch(`/api/v1/products?ids=${ids.join(',')}`).then((r) => r.json())
        : Promise.resolve({ items: [] }),
      fetch('/api/v1/branches').then((r) => r.json()),
      loggedIn ? fetch('/api/v1/addresses').then((r) => r.json()) : Promise.resolve({ items: [] }),
    ])
      .then(([productData, branchData, addressData]) => {
        setProducts((productData.items || []) as Product[]);
        setBranches((branchData.items || []) as Branch[]);
        setAddresses((addressData.items || []) as DeliveryAddress[]);
      })
      .catch(() => toast.error(te('networkFailure')))
      .finally(() => setBootstrapping(false));
  }, [items, loggedIn, te]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (method !== 'pickup' || !branchId) {
        if (!cancelled) {
          setSlots([]);
          setSlotId('');
        }
        return;
      }
      try {
        const response = await fetch(`/api/v1/pickup-slots?branchId=${branchId}`);
        const data = await response.json() as { items?: PickupSlot[] };
        const next = data.items || [];
        if (!cancelled) {
          setSlots(next);
          setSlotId((current) => (next.some((slot) => slot.id === current) ? current : ''));
        }
      } catch {
        if (!cancelled) toast.error(te('networkFailure'));
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [branchId, method, te]);

  const selectedSlot = slots.find((slot) => slot.id === slotId);
  const preview = useMemo(() => {
    const lines =
      channel === 'rental'
        ? rentalItems.map((line) => {
            const product = products.find((p) => p.id === line.productId);
            const unit = product?.rental_price || 0;
            return {
              itemType: 'rental' as const,
              ...calculateLineSubtotal(unit, line.quantity, 'rental', line.startDate, line.endDate),
            };
          })
        : saleItems.map((line) => {
            const product = products.find((p) => p.id === line.productId);
            const unit = product?.purchase_price || 0;
            return {
              itemType: 'sale' as const,
              ...calculateLineSubtotal(unit, line.quantity, 'sale'),
            };
          });
    const provisional = calculateTotals(lines, 0);
    const deliveryFee = resolveDeliveryFee(provisional.subtotal, method);
    return calculateTotals(lines, deliveryFee);
  }, [channel, rentalItems, saleItems, products, method]);

  async function onSaveAddress() {
    const result = await saveDeliveryAddress({
      label: newAddress.label || undefined,
      city: newAddress.city,
      district: newAddress.district || undefined,
      street: newAddress.street,
      buildingNumber: newAddress.buildingNumber || undefined,
      additionalInformation: newAddress.additionalInformation || undefined,
      latitude: newAddress.latitude ? Number(newAddress.latitude) : null,
      longitude: newAddress.longitude ? Number(newAddress.longitude) : null,
    });
    if (result.error || !result.address) {
      toast.error(te(result.error || 'addressSaveFailed'));
      return;
    }
    setAddresses((current) => [result.address as DeliveryAddress, ...current]);
    setAddressId(result.address.id);
    setShowNewAddress(false);
    toast.success(t('addressSaved'));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!loggedIn) {
      toast.error(te('loginRequired'));
      return;
    }
    if (items.length === 0) return;
    if (!name.trim() || !phone.trim()) {
      toast.error(te('validation'));
      return;
    }
    if (method === 'pickup' && (!branchId || !slotId)) {
      toast.error(te('pickupRequiresBranch'));
      return;
    }
    if (method === 'delivery' && !addressId) {
      toast.error(te('deliveryRequiresAddress'));
      return;
    }
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    const result = await submitOrder({
      order_type: channel,
      fulfillment_method: method,
      customer_name: name,
      customer_phone: phone,
      customer_email: email,
      branch_id: method === 'pickup' ? branchId : undefined,
      pickup_slot_id: method === 'pickup' ? slotId : undefined,
      pickup_date: method === 'pickup' ? selectedSlot?.date : undefined,
      pickup_time: method === 'pickup' ? selectedSlot?.start_time : undefined,
      delivery_address_id: method === 'delivery' ? addressId : undefined,
      return_date: channel === 'rental' ? rentalItems[0]?.endDate : undefined,
      notes,
      client_request_id: checkoutRequestId(channel),
      items:
        channel === 'rental'
          ? rentalItems.map((line) => ({
              productId: line.productId,
              itemType: 'rental' as const,
              quantity: line.quantity,
              rentalStartDate: line.startDate,
              rentalEndDate: line.endDate,
            }))
          : saleItems.map((line) => ({
              productId: line.productId,
              itemType: 'sale' as const,
              quantity: line.quantity,
            })),
    });
    setLoading(false);
    if (result.error || !result.orderNumber) {
      submitting.current = false;
      toast.error(te(result.error || 'orderCreateFailed'));
      return;
    }
    clearCheckoutRequestId(channel);
    if (channel === 'sale') clearSale();
    else clearRental();
    router.push(`/order-confirmation?order=${result.orderNumber}`);
  }

  if (bootstrapping) return <ListSkeleton rows={5} />;

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground mb-4">{t('emptyCart')}</p>
        <Link href={`/${channel}`}><Button>{t('browse')}</Button></Link>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 space-y-4">
        <h2 className="text-2xl font-bold">{t('loginTitle')}</h2>
        <p className="text-muted-foreground">{t('loginRequired')}</p>
        <Link href="/login"><Button>{t('loginNow')}</Button></Link>
      </div>
    );
  }

  const steps = [
    t('stepOrder'),
    t('stepFulfillment'),
    t('stepCustomer'),
    t('stepReview'),
    t('stepConfirm'),
  ];
  const canConfirm =
    Boolean(name.trim() && phone.trim()) &&
    (method === 'pickup' ? Boolean(branchId && slotId) : Boolean(addressId));

  return (
    <form onSubmit={onSubmit} className="space-y-8 pb-28 lg:pb-0">
      <ol className="grid grid-cols-5 gap-2 text-center">
        {steps.map((step, index) => (
          <li key={step} className="ds-card px-2 py-3">
            <p className="text-xs text-gold-dark font-semibold">{index + 1}</p>
            <p className="text-[11px] md:text-xs mt-1 leading-tight">{step}</p>
          </li>
        ))}
      </ol>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="ds-card p-6 space-y-4">
            <h2 className="font-semibold">{t('stepOrder')}</h2>
            <ul className="divide-y divide-border">
              {(channel === 'rental' ? rentalItems : saleItems).map((line) => {
                const product = products.find((item) => item.id === line.productId);
                const name = product ? getLocalizedField(product, 'name', locale) : line.productId;
                const rentalLine = channel === 'rental' ? (line as RentalCartItem) : null;
                return (
                  <li key={`${line.productId}-${rentalLine?.startDate || ''}`} className="py-3 flex justify-between gap-4">
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="text-sm text-muted-foreground">× {line.quantity}</p>
                      {rentalLine && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <CalendarDays className="w-3.5 h-3.5" />
                          {rentalLine.startDate} — {rentalLine.endDate}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="ds-card p-6 space-y-4">
            <h2 className="font-semibold">{t('stepFulfillment')}</h2>
            <p className="text-sm text-muted-foreground">{t('fulfillmentHint')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod('delivery')}
                className={cn(
                  'rounded-2xl px-4 py-5 text-start min-h-[7.5rem] border',
                  method === 'delivery' ? 'bg-charcoal text-off-white border-charcoal' : 'bg-sand border-transparent'
                )}
              >
                <Truck className="w-5 h-5 mb-2" aria-hidden />
                <p className="font-medium">{t('delivery')}</p>
                <p className={cn('text-sm mt-1', method === 'delivery' ? 'text-off-white/75' : 'text-muted-foreground')}>
                  {t('deliveryDesc')}
                </p>
              </button>
              <button
                type="button"
                onClick={() => setMethod('pickup')}
                className={cn(
                  'rounded-2xl px-4 py-5 text-start min-h-[7.5rem] border',
                  method === 'pickup' ? 'bg-charcoal text-off-white border-charcoal' : 'bg-sand border-transparent'
                )}
              >
                <Store className="w-5 h-5 mb-2" aria-hidden />
                <p className="font-medium">{t('pickup')}</p>
                <p className={cn('text-sm mt-1', method === 'pickup' ? 'text-off-white/75' : 'text-muted-foreground')}>
                  {t('pickupDesc')}
                </p>
              </button>
            </div>
          </section>

          {method === 'pickup' && (
            <section className="ds-card p-6 space-y-4">
              <h2 className="font-semibold">{t('stepPickup')}</h2>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full rounded-xl bg-background px-4 py-2.5"
                required
              >
                <option value="">{t('selectBranch')}</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {locale === 'ar' ? branch.name_ar : branch.name_en || branch.name_ar}
                  </option>
                ))}
              </select>
              {branchId && slots.length === 0 && (
                <p className="text-sm text-muted-foreground">{t('noSlots')}</p>
              )}
              <div className="grid gap-2">
                {slots.map((slot) => (
                  <label
                    key={slot.id}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 min-h-11 ${
                      slotId === slot.id ? 'bg-gold/10' : 'bg-muted'
                    }`}
                  >
                    <span>{slot.date} · {slot.start_time} - {slot.end_time}</span>
                    <input type="radio" name="slot" checked={slotId === slot.id} onChange={() => setSlotId(slot.id)} />
                  </label>
                ))}
              </div>
            </section>
          )}

          {method === 'delivery' && (
            <section className="ds-card p-6 space-y-4">
              <h2 className="font-semibold">{t('stepDelivery')}</h2>
              {addresses.length === 0 && !showNewAddress && (
                <p className="text-sm text-muted-foreground">{t('noAddresses')}</p>
              )}
              <div className="grid gap-2">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`rounded-xl px-4 py-3 ${addressId === address.id ? 'bg-gold/10' : 'bg-muted'}`}
                  >
                    <input
                      type="radio"
                      name="address"
                      className="me-2"
                      checked={addressId === address.id}
                      onChange={() => setAddressId(address.id)}
                    />
                    <span className="font-medium">{address.label || address.city}</span>
                    <p className="text-sm text-muted-foreground mt-1">
                      {[address.city, address.district, address.street, address.building_number].filter(Boolean).join(' · ')}
                    </p>
                  </label>
                ))}
              </div>
              <Button type="button" variant="outline" onClick={() => setShowNewAddress((v) => !v)}>
                {t('addAddress')}
              </Button>
              {showNewAddress && (
                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                  <Input label={t('label')} value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} />
                  <Input label={t('city')} value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} required />
                  <Input label={t('district')} value={newAddress.district} onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })} />
                  <Input label={t('street')} value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} required />
                  <Input label={t('buildingNumber')} value={newAddress.buildingNumber} onChange={(e) => setNewAddress({ ...newAddress, buildingNumber: e.target.value })} />
                  <Input label={t('additionalInformation')} value={newAddress.additionalInformation} onChange={(e) => setNewAddress({ ...newAddress, additionalInformation: e.target.value })} />
                  <Input label={t('latitude')} value={newAddress.latitude} onChange={(e) => setNewAddress({ ...newAddress, latitude: e.target.value })} dir="ltr" />
                  <Input label={t('longitude')} value={newAddress.longitude} onChange={(e) => setNewAddress({ ...newAddress, longitude: e.target.value })} dir="ltr" />
                  <Button type="button" className="sm:col-span-2" onClick={onSaveAddress}>{t('saveAddress')}</Button>
                </div>
              )}
            </section>
          )}

          <section className="ds-card p-6 space-y-4">
            <h2 className="font-semibold">{t('stepCustomer')}</h2>
            <Input label={t('name')} value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label={t('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} required dir="ltr" />
            <Input label={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
          </section>
        </div>

        <aside className="ds-card p-6 h-fit space-y-3 lg:sticky lg:top-24">
          <h2 className="font-semibold">{t('stepReview')}</h2>
          <p className="text-sm text-muted-foreground">{t('previewNote')}</p>
          <p className="flex justify-between"><span>{t('subtotal')}</span><span>{formatSar(preview.subtotal, locale)}</span></p>
          <p className="flex justify-between"><span>{t('deliveryFee')}</span><span>{formatSar(preview.deliveryFee, locale)}</span></p>
          <p className="flex justify-between"><span>{t('vat')}</span><span>{formatSar(preview.vat, locale)}</span></p>
          {channel === 'rental' && (
            <p className="flex justify-between"><span>{t('deposit')}</span><span>{formatSar(preview.deposit, locale)}</span></p>
          )}
          {preview.discount > 0 && (
            <p className="flex justify-between"><span>{t('discount')}</span><span>{formatSar(preview.discount, locale)}</span></p>
          )}
          <p className="flex justify-between font-bold text-lg border-t border-border pt-3">
            <span>{t('total')}</span><span>{formatSar(preview.total, locale)}</span>
          </p>
          <Textarea label={t('notes')} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <Button type="submit" className="w-full hidden lg:inline-flex" loading={loading} disabled={!canConfirm}>
            {t('confirm')}
          </Button>
        </aside>
      </div>
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-lg p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button type="submit" className="w-full" loading={loading} disabled={!canConfirm}>
          {t('confirm')}
        </Button>
      </div>
    </form>
  );
}
