import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getProfile } from '@/lib/auth/session';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { updateProfile } from '@/lib/actions/actions';

export default async function AccountProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const profile = await getProfile();
  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold">{t('account.profile')}</h1>
      <form
        action={async (formData) => {
          'use server';
          await updateProfile(formData);
        }}
        className="space-y-4 p-6 rounded-2xl border border-border bg-card"
      >
        <Input label={t('auth.fullName')} name="full_name" defaultValue={profile?.full_name} />
        <Input label={t('auth.phone')} name="phone" defaultValue={profile?.phone || ''} dir="ltr" />
        <Button type="submit">{t('common.save')}</Button>
      </form>
    </div>
  );
}
