import { setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { ProfileForm } from '@/components/dashboard/profile-form';

export default async function AccountProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'الملف الشخصي' : 'Profile'}</h1>
      <ProfileForm profile={profile} />
    </div>
  );
}
