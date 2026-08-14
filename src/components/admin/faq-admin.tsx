'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { adminUpsertFaq, adminDeleteFaq } from '@/lib/actions/admin';
import type { FAQ } from '@/types/database';
import { toast } from 'sonner';

export function FaqAdmin({ items }: { items: FAQ[] }) {
  const router = useRouter();
  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-8">
      <form
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
        action={async (formData) => {
          const result = await adminUpsertFaq(formData);
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
      >
        <Input name="question_ar" required label="سؤال" />
        <Input name="question_en" required label="Question" />
        <Textarea name="answer_ar" required label="إجابة" />
        <Textarea name="answer_en" required label="Answer" />
        <input type="hidden" name="is_active" value="true" />
        <Button type="submit">Save</Button>
      </form>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {items.map((item) => (
          <div key={item.id} className="p-4 flex justify-between gap-3">
            <p className="font-medium">{item.question_ar}</p>
            <button type="button" className="text-error text-sm" onClick={async () => { await adminDeleteFaq(item.id); router.refresh(); }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
