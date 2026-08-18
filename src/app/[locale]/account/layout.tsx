import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { AccountMobileNav } from '@/components/account/account-mobile-nav';
import { getProfile } from '@/lib/auth/session';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { redirect } from 'next/navigation';
import { signOut } from '@/lib/actions/actions';
import { BrandMark } from '@/components/ds/brand-mark';

export default async function AccountLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await getProfile();
  if (!profile) redirect(`/${locale}/login`);
  const t = await getTranslations();

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar variant="user" />
      <div className="flex-1 min-w-0">
        <header className="h-16 border-b border-border px-4 md:px-8 flex items-center justify-between bg-sand/40">
          <Link href="/" className="flex items-center gap-2 min-h-11">
            <BrandMark size="sm" />
            <span className="font-semibold">{t('common.siteName')}</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-muted-foreground">{profile.full_name}</span>
            <form action={async () => { 'use server'; await signOut(); redirect(`/${locale}`); }}>
              <Button type="submit" variant="ghost" size="sm">{t('common.logout')}</Button>
            </form>
          </div>
        </header>
        <div className="p-4 md:p-8 pb-28 md:pb-8">
          <AccountMobileNav />
          {children}
        </div>
      </div>
    </div>
  );
}
