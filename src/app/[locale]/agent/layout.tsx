import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth/session';
import { isDeliveryAgent } from '@/lib/domain/authz';
import { BrandMark } from '@/components/ds/brand-mark';
import { Button } from '@/components/ui/button';
import { signOut } from '@/lib/actions/actions';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AgentLayout({
  children,
  params,
}: LayoutProps<'/[locale]/agent'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const profile = await getProfile();
  if (!profile || !isDeliveryAgent(profile)) redirect(`/${locale}/account`);
  const t = await getTranslations();

  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="sticky top-0 z-40 bg-background/95 border-b border-border h-14 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <BrandMark size="sm" />
          <h1 className="font-semibold truncate">{t('agent.title')}</h1>
        </div>
        <form action={async () => { 'use server'; await signOut(); redirect(`/${locale}`); }}>
          <Button type="submit" variant="ghost" size="sm">{t('common.logout')}</Button>
        </form>
      </header>
      <div className="px-4 py-4 max-w-lg mx-auto">{children}</div>
    </div>
  );
}
