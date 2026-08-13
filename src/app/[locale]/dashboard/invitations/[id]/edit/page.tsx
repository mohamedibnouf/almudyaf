import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { getInvitationById } from '@/lib/services/invitation.service';
import { getEventCategories, getAllTemplates } from '@/lib/services/content.service';
import { InvitationForm } from '@/components/dashboard/invitation-form';

export default async function EditInvitationPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);
  const invitation = await getInvitationById(id);
  if (!invitation || invitation.owner_id !== profile.id) notFound();
  const t = await getTranslations('invitation');
  const [categories, templates] = await Promise.all([getEventCategories(), getAllTemplates()]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('edit')}</h1>
      <InvitationForm categories={categories} templates={templates} invitation={invitation} userId={profile.user_id} />
    </div>
  );
}
