import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getPublishedInvitation } from '@/lib/services/content.service';
import { InvitationTemplateRenderer } from '@/components/invitations/invitation-renderer';
import { recordInvitationView } from '@/lib/actions/actions';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const invitation = await getPublishedInvitation(slug);
  if (!invitation) return { title: 'Almudyaf' };
  return {
    title: `${invitation.title} | Almudyaf`,
    description: invitation.description || invitation.title,
    openGraph: {
      title: invitation.title,
      description: invitation.description || invitation.host_name,
      locale: locale === 'ar' ? 'ar_SA' : 'en_US',
    },
  };
}

export default async function PublicInvitationPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const invitation = await getPublishedInvitation(slug);
  if (!invitation) notFound();
  await recordInvitationView(invitation.id);

  return <InvitationTemplateRenderer invitation={invitation} locale={locale} />;
}
