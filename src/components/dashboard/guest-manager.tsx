'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { createGuest, deleteGuest } from '@/lib/actions/actions';
import type { Guest, Invitation } from '@/types/database';
import { toast } from 'sonner';

export function GuestManager({ guests, invitations }: { guests: Guest[]; invitations: Invitation[] }) {
  const t = useTranslations('guest');
  const tc = useTranslations('common');
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (formData: FormData) => {
    setLoading(true);
    const result = await createGuest(formData);
    setLoading(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success(tc('success'));
    router.refresh();
  };

  return (
    <div className="grid lg:grid-cols-[320px_1fr] gap-8">
      <form action={onSubmit} className="rounded-2xl border border-border bg-card p-5 space-y-3 h-fit">
        <h2 className="font-semibold">{t('add')}</h2>
        <Select name="invitation_id" required>
          {invitations.map((invitation) => (
            <option key={invitation.id} value={invitation.id}>{invitation.title}</option>
          ))}
        </Select>
        <Input name="name" label={t('name')} required />
        <Input name="phone" label={t('phone')} dir="ltr" />
        <Input name="email" type="email" label={t('email')} dir="ltr" />
        <Button type="submit" className="w-full" loading={loading} disabled={invitations.length === 0}>
          {t('add')}
        </Button>
      </form>
      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-muted-foreground border-b border-border">
            <tr>
              <th className="text-start p-4">{t('name')}</th>
              <th className="text-start p-4">{t('status')}</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {guests.map((guest) => (
              <tr key={guest.id} className="border-b border-border last:border-0">
                <td className="p-4">
                  <p className="font-medium">{guest.name}</p>
                  <p className="text-xs text-muted-foreground">{guest.phone}</p>
                </td>
                <td className="p-4">{t(guest.rsvp_status === 'not_attending' ? 'notAttending' : guest.rsvp_status)}</td>
                <td className="p-4 text-end">
                  <button
                    type="button"
                    className="text-error text-xs"
                    onClick={async () => {
                      if (!confirm(t('deleteConfirm'))) return;
                      await deleteGuest(guest.id);
                      router.refresh();
                    }}
                  >
                    {tc('delete')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
