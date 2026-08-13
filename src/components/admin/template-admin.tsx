'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { adminUpsertTemplate, adminDeleteTemplate } from '@/lib/actions/admin';
import type { EventCategory, InvitationTemplate } from '@/types/database';
import { toast } from 'sonner';

export function TemplateAdmin({
  templates,
  categories,
}: {
  templates: InvitationTemplate[];
  categories: EventCategory[];
}) {
  const router = useRouter();

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-8">
      <form
        action={async (formData) => {
          const result = await adminUpsertTemplate(formData);
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
      >
        <Input name="name_ar" required label="العربية" />
        <Input name="name_en" required label="English" />
        <Input name="slug" required label="slug" dir="ltr" />
        <Select name="category_id">
          <option value="">—</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name_ar}</option>
          ))}
        </Select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_featured" value="true" /> Featured
        </label>
        <input type="hidden" name="is_active" value="true" />
        <Button type="submit">Save</Button>
      </form>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {templates.map((tmpl) => (
          <div key={tmpl.id} className="p-4 flex justify-between">
            <div>
              <p className="font-medium">{tmpl.name_ar}</p>
              <p className="text-xs text-muted-foreground">{tmpl.slug}</p>
            </div>
            <button
              type="button"
              className="text-error text-sm"
              onClick={async () => {
                await adminDeleteTemplate(tmpl.id);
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
