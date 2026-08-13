import { setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { DemoModeBanner } from '@/components/demo/demo-mode-banner';

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await requireProfile(locale);

  return (
    <div className="min-h-screen bg-muted/30 flex">
      <DashboardSidebar />
      <div className="flex-1 min-w-0">
        <DashboardHeader name={profile.full_name} />
        <div className="p-4 md:p-8">
          <DemoModeBanner variant="dashboard" />
          {children}
        </div>
      </div>
    </div>
  );
}
