import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { getEventCategories, getAllTemplates } from '@/lib/services/content.service';
import { InvitationForm } from '@/components/dashboard/invitation-form';

export default async function NewInvitationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  const t = await getTranslations('invitation');
  const [categories, templates] = await Promise.all([getEventCategories(), getAllTemplates()]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('create')}</h1>
      <InvitationForm categories={categories} templates={templates} userId={profile.user_id} />
    </div>
  );
}
