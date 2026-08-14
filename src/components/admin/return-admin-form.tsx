'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { adminRecordReturn } from '@/lib/actions/admin';
import { toast } from 'sonner';

export function ReturnAdminForm() {
  const router = useRouter();

  return (
    <form
      className="rounded-2xl border border-border bg-card p-5 space-y-3 mb-8 max-w-lg"
      action={async (formData) => {
        const result = await adminRecordReturn(formData);
        if (result.error) toast.error(result.error);
        else {
          toast.success('OK');
          router.refresh();
        }
      }}
    >
      <Input name="order_id" label="Order UUID" dir="ltr" required />
      <Select name="condition" label="Condition" defaultValue="normal">
        <option value="normal">Returned normally</option>
        <option value="damaged">Damaged</option>
        <option value="missing">Missing</option>
        <option value="mixed">Mixed</option>
      </Select>
      <Input name="late_days" type="number" label="Late days" defaultValue="0" />
      <Input name="late_fee" type="number" label="Late fee (not charged automatically)" defaultValue="0" />
      <Textarea name="notes" label="Notes" />
      <Button type="submit">Record return</Button>
    </form>
  );
}
