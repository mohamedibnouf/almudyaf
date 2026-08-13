'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { adminUpsertTestimonial, adminDeleteTestimonial } from '@/lib/actions/admin';
import type { Testimonial } from '@/types/database';
import { toast } from 'sonner';

export function TestimonialAdmin({ items }: { items: Testimonial[] }) {
  const router = useRouter();
  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-8">
      <form
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
        action={async (formData) => {
          const result = await adminUpsertTestimonial(formData);
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
      >
        <Input name="name" required label="Name" />
        <Input name="role" label="Role" />
        <Textarea name="content_ar" required label="عربي" />
        <Textarea name="content_en" required label="English" />
        <Input name="rating" type="number" defaultValue={5} />
        <input type="hidden" name="is_active" value="true" />
        <Button type="submit">Save</Button>
      </form>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {items.map((item) => (
          <div key={item.id} className="p-4 flex justify-between">
            <p className="font-medium">{item.name}</p>
            <button type="button" className="text-error text-sm" onClick={async () => { await adminDeleteTestimonial(item.id); router.refresh(); }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
