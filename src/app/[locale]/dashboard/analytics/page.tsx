import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Eye, Users, CheckCircle, Percent } from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { AnalyticsChart } from '@/components/dashboard/analytics-chart';
import { requireProfile } from '@/lib/auth/guards';
import { getDashboardStats, getUserInvitations, getInvitationAnalytics } from '@/lib/services/invitation.service';

export default async function AnalyticsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireProfile(locale);
  const t = await getTranslations('dashboard');
  const stats = await getDashboardStats();
  const { data: invitations } = await getUserInvitations(1);
  const first = invitations[0];
  const analytics = first
    ? await getInvitationAnalytics(first.id)
    : { confirmed: stats?.confirmed || 0, declined: 0, pending: stats?.pending || 0 };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('analytics')}</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title={t('views')} value={stats?.views || 0} icon={Eye} />
        <StatCard title={t('totalGuests')} value={stats?.totalGuests || 0} icon={Users} />
        <StatCard title={t('confirmedGuests')} value={stats?.confirmed || 0} icon={CheckCircle} />
        <StatCard title={t('rsvpRate')} value={stats && stats.totalGuests ? `${Math.round((stats.confirmed / stats.totalGuests) * 100)}%` : '0%'} icon={Percent} />
      </div>
      <AnalyticsChart confirmed={analytics.confirmed} declined={analytics.declined} pending={analytics.pending} />
    </div>
  );
}
