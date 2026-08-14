'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { adminUpdateSetting } from '@/lib/actions/admin';
import { toast } from 'sonner';

export function SettingsAdmin({
  settings,
}: {
  settings: Record<string, Record<string, unknown>>;
}) {
  const router = useRouter();
  const hero = settings.hero || {};
  const contact = settings.contact || {};
  const pickup = settings.pickup || {};
  const vat = settings.vat || {};
  const rental = settings.rental || {};

  return (
    <div className="space-y-8 max-w-2xl">
      <form
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
        action={async (formData) => {
          const result = await adminUpdateSetting('hero', {
            title_ar: formData.get('title_ar'),
            title_en: formData.get('title_en'),
            subtitle_ar: formData.get('subtitle_ar'),
            subtitle_en: formData.get('subtitle_en'),
          });
          if (result.error) toast.error(result.error);
          else {
            toast.success('OK');
            router.refresh();
          }
        }}
      >
        <h2 className="font-semibold">Hero</h2>
        <Input name="title_ar" defaultValue={String(hero.title_ar || '')} />
        <Input name="title_en" defaultValue={String(hero.title_en || '')} />
        <Textarea name="subtitle_ar" defaultValue={String(hero.subtitle_ar || '')} />
        <Textarea name="subtitle_en" defaultValue={String(hero.subtitle_en || '')} />
        <Button type="submit">Save</Button>
      </form>
      <form
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
        action={async (formData) => {
          const result = await adminUpdateSetting('contact', {
            phone: formData.get('phone'),
            email: formData.get('email'),
            whatsapp: formData.get('whatsapp'),
            address_ar: formData.get('address_ar'),
            address_en: formData.get('address_en'),
          });
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
      >
        <h2 className="font-semibold">Contact</h2>
        <Input name="phone" defaultValue={String(contact.phone || '')} dir="ltr" />
        <Input name="email" defaultValue={String(contact.email || '')} dir="ltr" />
        <Input name="whatsapp" defaultValue={String(contact.whatsapp || '')} dir="ltr" label="WhatsApp" />
        <Input name="address_ar" defaultValue={String(contact.address_ar || '')} />
        <Input name="address_en" defaultValue={String(contact.address_en || '')} />
        <Button type="submit">Save</Button>
      </form>
      <form
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
        action={async (formData) => {
          const result = await adminUpdateSetting('pickup', {
            branch_ar: formData.get('branch_ar'),
            branch_en: formData.get('branch_en'),
            hours_ar: formData.get('hours_ar'),
            hours_en: formData.get('hours_en'),
          });
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
      >
        <h2 className="font-semibold">Pickup</h2>
        <Input name="branch_ar" defaultValue={String(pickup.branch_ar || '')} />
        <Input name="branch_en" defaultValue={String(pickup.branch_en || '')} />
        <Input name="hours_ar" defaultValue={String(pickup.hours_ar || '')} />
        <Input name="hours_en" defaultValue={String(pickup.hours_en || '')} />
        <Button type="submit">Save</Button>
      </form>
      <form
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
        action={async (formData) => {
          const vatResult = await adminUpdateSetting('vat', { rate: Number(formData.get('vat_rate') || 0.15) });
          const rentalResult = await adminUpdateSetting('rental', { deposit_rate: Number(formData.get('deposit_rate') || 0.2) });
          if (vatResult.error || rentalResult.error) toast.error(vatResult.error || rentalResult.error);
          else router.refresh();
        }}
      >
        <h2 className="font-semibold">VAT / Deposit</h2>
        <Input name="vat_rate" type="number" step="0.01" defaultValue={String(vat.rate || 0.15)} dir="ltr" />
        <Input name="deposit_rate" type="number" step="0.01" defaultValue={String(rental.deposit_rate || 0.2)} dir="ltr" />
        <Button type="submit">Save</Button>
      </form>
    </div>
  );
}
