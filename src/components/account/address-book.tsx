'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveDeliveryAddress } from '@/lib/actions/actions';
import type { DeliveryAddress } from '@/types/database';

export function AddressBook({ initialAddresses }: { initialAddresses: DeliveryAddress[] }) {
  const t = useTranslations('checkout');
  const te = useTranslations('errors');
  const tc = useTranslations('common');
  const [addresses, setAddresses] = useState(initialAddresses);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    label: '',
    city: '',
    district: '',
    street: '',
    buildingNumber: '',
    additionalInformation: '',
    latitude: '',
    longitude: '',
  });

  async function onSave() {
    const result = await saveDeliveryAddress({
      label: form.label || undefined,
      city: form.city,
      district: form.district || undefined,
      street: form.street,
      buildingNumber: form.buildingNumber || undefined,
      additionalInformation: form.additionalInformation || undefined,
      latitude: form.latitude ? Number(form.latitude) : null,
      longitude: form.longitude ? Number(form.longitude) : null,
    });
    if (result.error || !result.address) {
      toast.error(te(result.error || 'addressSaveFailed'));
      return;
    }
    setAddresses((current) => [result.address as DeliveryAddress, ...current]);
    setOpen(false);
    toast.success(t('addressSaved'));
  }

  return (
    <div className="space-y-4">
      {addresses.length === 0 && <p className="text-muted-foreground">{t('noAddresses')}</p>}
      {addresses.map((address) => (
        <div key={address.id} className="p-4 rounded-2xl border border-border bg-card">
          <p className="font-medium">{address.label || address.city}</p>
          <p className="text-sm text-muted-foreground">
            {[address.city, address.district, address.street, address.building_number, address.additional_information].filter(Boolean).join(' · ')}
          </p>
        </div>
      ))}
      <Button variant="outline" onClick={() => setOpen((v) => !v)}>{t('addAddress')}</Button>
      {open && (
        <div className="grid sm:grid-cols-2 gap-3 p-4 rounded-2xl border border-border bg-card">
          <Input label={t('label')} value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          <Input label={t('city')} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input label={t('district')} value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          <Input label={t('street')} value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} />
          <Input label={t('buildingNumber')} value={form.buildingNumber} onChange={(e) => setForm({ ...form, buildingNumber: e.target.value })} />
          <Input label={t('additionalInformation')} value={form.additionalInformation} onChange={(e) => setForm({ ...form, additionalInformation: e.target.value })} />
          <Input label={t('latitude')} value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} dir="ltr" />
          <Input label={t('longitude')} value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} dir="ltr" />
          <Button className="sm:col-span-2" onClick={onSave}>{tc('save')}</Button>
        </div>
      )}
    </div>
  );
}
