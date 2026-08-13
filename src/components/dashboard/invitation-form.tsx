'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ImageUploader } from '@/components/ui/image-uploader';
import { createInvitation, updateInvitation } from '@/lib/actions/actions';
import type { EventCategory, Invitation, InvitationTemplate } from '@/types/database';
import { toast } from 'sonner';

interface InvitationFormProps {
  categories: EventCategory[];
  templates: InvitationTemplate[];
  invitation?: Invitation;
  userId: string;
}

export function InvitationForm({ categories, templates, invitation, userId }: InvitationFormProps) {
  const t = useTranslations('invitation');
  const tc = useTranslations('common');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [cover, setCover] = useState(invitation?.cover_image || '');

  const onSubmit = async (formData: FormData) => {
    formData.set('cover_image', cover);
    setLoading(true);
    const result = invitation
      ? await updateInvitation(invitation.id, formData)
      : await createInvitation(formData);
    setLoading(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success(tc('success'));
    router.push('/dashboard/invitations');
    router.refresh();
  };

  return (
    <form action={onSubmit} className="space-y-4 max-w-2xl">
      <Input name="title" label={t('title')} defaultValue={invitation?.title} required />
      <Input name="host_name" label={t('hostName')} defaultValue={invitation?.host_name} required />
      <Textarea name="description" label={t('description')} defaultValue={invitation?.description || ''} />
      <div className="grid sm:grid-cols-2 gap-4">
        <Input name="event_date" type="date" label={t('eventDate')} defaultValue={invitation?.event_date || ''} />
        <Input name="event_time" type="time" label={t('eventTime')} defaultValue={invitation?.event_time?.slice(0, 5) || ''} />
      </div>
      <Input name="location" label={t('location')} defaultValue={invitation?.location || ''} />
      <Input name="address" label={t('address')} defaultValue={invitation?.address || ''} />
      <Input name="map_url" label={t('mapUrl')} defaultValue={invitation?.map_url || ''} dir="ltr" />
      <Select name="category_id" label={t('category')} defaultValue={invitation?.category_id || ''}>
        <option value="">—</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name_ar} / {c.name_en}</option>
        ))}
      </Select>
      <Select name="template_id" label={t('template')} defaultValue={invitation?.template_id || ''}>
        <option value="">—</option>
        {templates.map((tmpl) => (
          <option key={tmpl.id} value={tmpl.id}>{tmpl.name_ar} / {tmpl.name_en}</option>
        ))}
      </Select>
      {invitation && (
        <Select name="status" label={tc('status')} defaultValue={invitation.status}>
          <option value="draft">{tc('draft')}</option>
          <option value="published">{tc('published')}</option>
          <option value="archived">{tc('archived')}</option>
        </Select>
      )}
      <ImageUploader
        bucket="invitation-covers"
        folder={userId}
        value={cover}
        onChange={setCover}
        label={t('coverImage')}
      />
      <Button type="submit" loading={loading}>{invitation ? t('edit') : t('create')}</Button>
    </form>
  );
}
