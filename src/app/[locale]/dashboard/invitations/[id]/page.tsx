import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { requireProfile } from '@/lib/auth/guards';
import { getInvitationById, getInvitationAnalytics, getInvitationGuests } from '@/lib/services/invitation.service';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/dashboard/stat-card';
import { Eye, Users, CheckCircle, Percent } from 'lucide-react';
import { siteConfig } from '@/config/site';

export default async function InvitationDetailPage({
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
  const td = await getTranslations('dashboard');
  const [analytics, guests] = await Promise.all([
    getInvitationAnalytics(id),
    getInvitationGuests(id),
  ]);
  const publicUrl = `${siteConfig.url}/${locale}/${siteConfig.invitationPath}/${invitation.slug}`;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">{invitation.title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{invitation.host_name}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/invitations/${id}/edit`}><Button variant="outline">{t('edit')}</Button></Link>
          {invitation.status === 'published' && (
            <a href={publicUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary">{t('shareLink')}</Button>
            </a>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title={td('views')} value={analytics.totalViews} icon={Eye} />
        <StatCard title={td('totalGuests')} value={analytics.totalGuests} icon={Users} />
        <StatCard title={td('confirmedGuests')} value={analytics.confirmed} icon={CheckCircle} />
        <StatCard title={td('rsvpRate')} value={`${analytics.rsvpRate}%`} icon={Percent} />
      </div>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {guests.map((guest) => (
          <div key={guest.id} className="px-5 py-4 border-b border-border last:border-0 flex justify-between">
            <div>
              <p className="font-medium">{guest.name}</p>
              <p className="text-sm text-muted-foreground">{guest.phone}</p>
            </div>
            <span className="text-xs text-gold">{guest.rsvp_status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
