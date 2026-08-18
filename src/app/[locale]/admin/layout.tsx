import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth/session';
import { isOps } from '@/lib/domain/authz';
import { opsNavigation } from '@/lib/ops/nav';
import { OpsSidebar } from '@/components/ops/ops-sidebar';
import { Button } from '@/components/ui/button';
import { signOut } from '@/lib/actions/actions';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await getProfile();
  if (!profile || !isOps(profile)) {
    redirect(`/${locale}/account`);
  }
  const t = await getTranslations();
  const items = opsNavigation({ profile });

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      <OpsSidebar items={items} name={profile.full_name} />
      <div className="flex-1 min-w-0">
        <header className="hidden lg:flex h-16 border-b border-border px-4 md:px-8 items-center justify-between bg-card/50">
          <p className="font-medium truncate">{profile.full_name}</p>
          <form action={async () => { 'use server'; await signOut(); redirect(`/${locale}`); }}>
            <Button type="submit" variant="ghost" size="sm">{t('common.logout')}</Button>
          </form>
        </header>
        <div className="p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}
