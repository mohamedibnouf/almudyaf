import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listPickupSlots, slotRemaining } from '@/lib/services/order.service';
import { PickupSlotAdmin } from '@/components/admin/pickup-slot-admin';

export default async function AdminSlotsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const slots = await listPickupSlots();
  const rows = await Promise.all(slots.map(async (slot) => ({
    ...slot,
    remaining: await slotRemaining(slot.id),
  })));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'مواعيد الاستلام' : 'Pickup slots'}</h1>
      <PickupSlotAdmin slots={rows} />
    </div>
  );
}
