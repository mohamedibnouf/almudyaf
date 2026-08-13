import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Mail, Users, CheckCircle, Clock } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { StatCard } from '@/components/dashboard/stat-card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { getDashboardStats, getUserInvitations } from '@/lib/services/invitation.service';
import { requireProfile } from '@/lib/auth/guards';

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireProfile(locale);
  const t = await getTranslations('dashboard');
  const stats = await getDashboardStats();
  const { data: invitations } = await getUserInvitations(1);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">{t('overview')}</h1>
        <Link href="/dashboard/invitations/new">
          <Button>{t('createInvitation')}</Button>
        </Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard title={t('myInvitations')} value={stats?.invitations || 0} icon={Mail} />
        <StatCard title={t('totalGuests')} value={stats?.totalGuests || 0} icon={Users} />
        <StatCard title={t('confirmedGuests')} value={stats?.confirmed || 0} icon={CheckCircle} />
        <StatCard title={t('pendingGuests')} value={stats?.pending || 0} icon={Clock} />
      </div>
      {invitations.length === 0 ? (
        <EmptyState
          icon={Mail}
          title={t('noInvitations')}
          description={t('noInvitationsDesc')}
          action={
            <Link href="/dashboard/invitations/new">
              <Button>{t('createInvitation')}</Button>
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          {invitations.slice(0, 5).map((invitation) => (
            <Link
              key={invitation.id}
              href={`/dashboard/invitations/${invitation.id}`}
              className="flex items-center justify-between px-5 py-4 border-b border-border last:border-0 hover:bg-muted/40"
            >
              <div>
                <p className="font-medium">{invitation.title}</p>
                <p className="text-sm text-muted-foreground">{invitation.host_name}</p>
              </div>
              <span className="text-xs rounded-full px-3 py-1 bg-gold/10 text-gold">{invitation.status}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
