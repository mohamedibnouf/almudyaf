'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ImageUploader } from '@/components/ui/image-uploader';
import { updateProfile } from '@/lib/actions/actions';
import type { Profile } from '@/types/database';
import { toast } from 'sonner';

export function ProfileForm({ profile }: { profile: Profile }) {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const [loading, setLoading] = useState(false);
  const [avatar, setAvatar] = useState(profile.avatar_url || '');

  const onSubmit = async (formData: FormData) => {
    formData.set('avatar_url', avatar);
    setLoading(true);
    const result = await updateProfile(formData);
    setLoading(false);
    if (result.error) toast.error(result.error);
    else toast.success(tc('success'));
  };

  return (
    <form action={onSubmit} className="space-y-4 max-w-lg">
      <ImageUploader bucket="avatars" folder={profile.user_id} value={avatar} onChange={setAvatar} />
      <Input name="full_name" label={t('fullName')} defaultValue={profile.full_name} required />
      <Input name="phone" label={t('phone')} defaultValue={profile.phone || ''} dir="ltr" />
      <Button type="submit" loading={loading}>{tc('save')}</Button>
    </form>
  );
}
