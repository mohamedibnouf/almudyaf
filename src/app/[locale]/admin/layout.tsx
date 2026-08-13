import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { DemoModeBanner } from '@/components/demo/demo-mode-banner';

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireAdmin(locale);

  return (
    <div className="min-h-screen bg-muted/30 flex">
      <DashboardSidebar variant="admin" />
      <div className="flex-1 min-w-0">
        <DashboardHeader name={profile.full_name} variant="admin" />
        <div className="p-4 md:p-8">
          <DemoModeBanner variant="admin" />
          {children}
        </div>
      </div>
    </div>
  );
}
