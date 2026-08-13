import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Users, UserCheck, Mail, Percent } from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { requireAdmin } from '@/lib/auth/guards';
import { getAdminStats } from '@/lib/services/invitation.service';

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const stats = await getAdminStats();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('dashboard')}</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t('totalUsers')} value={stats.totalUsers} icon={Users} />
        <StatCard title={t('activeUsers')} value={stats.activeUsers} icon={UserCheck} />
        <StatCard title={t('totalInvitations')} value={stats.totalInvitations} icon={Mail} />
        <StatCard title={t('rsvpRate')} value={`${stats.rsvpRate}%`} icon={Percent} />
      </div>
    </div>
  );
}
