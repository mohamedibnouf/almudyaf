'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminUpsertPickupSlot } from '@/lib/actions/admin';
import type { PickupSlot } from '@/types/database';
import { toast } from 'sonner';

export function PickupSlotAdmin({
  slots,
}: {
  slots: (PickupSlot & { remaining: number })[];
}) {
  const router = useRouter();

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-8">
      <form
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
        action={async (formData) => {
          const result = await adminUpsertPickupSlot(formData);
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
      >
        <Input name="slot_date" type="date" label="التاريخ" required />
        <Input name="start_time" type="time" label="من" required />
        <Input name="end_time" type="time" label="إلى" required />
        <Input name="max_orders" type="number" label="أقصى عدد طلبات" defaultValue="10" required />
        <Button type="submit">Save</Button>
      </form>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {slots.map((slot) => (
          <div key={slot.id} className="p-4 flex justify-between">
            <p>{slot.slot_date} · {slot.start_time.slice(0, 5)}–{slot.end_time.slice(0, 5)}</p>
            <p className="text-sm text-muted-foreground">{slot.remaining}/{slot.max_orders}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
