'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { adminUpsertCategory, adminDeleteCategory } from '@/lib/actions/admin';
import type { EventCategory } from '@/types/database';
import { toast } from 'sonner';

export function CategoryAdmin({ categories }: { categories: EventCategory[] }) {
  const router = useRouter();

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-8">
      <form
        action={async (formData) => {
          const result = await adminUpsertCategory(formData);
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
      >
        <Input name="name_ar" label="العربية" required />
        <Input name="name_en" label="English" required />
        <Input name="slug" label="slug" required dir="ltr" />
        <Input name="icon" label="icon" dir="ltr" />
        <Textarea name="description_ar" label="وصف عربي" />
        <Textarea name="description_en" label="English description" />
        <input type="hidden" name="is_active" value="true" />
        <Button type="submit">Save</Button>
      </form>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {categories.map((category) => (
          <div key={category.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">{category.name_ar}</p>
              <p className="text-xs text-muted-foreground">{category.slug}</p>
            </div>
            <button
              type="button"
              className="text-error text-sm"
              onClick={async () => {
                await adminDeleteCategory(category.id);
                router.refresh();
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
