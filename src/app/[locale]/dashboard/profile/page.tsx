import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { ProfileForm } from '@/components/dashboard/profile-form';

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  const t = await getTranslations('dashboard');

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('profile')}</h1>
      <ProfileForm profile={profile} />
    </div>
  );
}
