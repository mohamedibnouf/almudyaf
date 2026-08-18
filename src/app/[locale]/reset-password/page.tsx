import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';
import { getSession } from '@/lib/auth/session';

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');
  const session = await getSession();

  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md p-8 rounded-2xl bg-card border border-border">
          <h1 className="text-2xl font-bold mb-2 text-center">{t('resetTitle')}</h1>
          <p className="text-muted-foreground text-center mb-8">{t('resetSubtitle')}</p>
          <ResetPasswordForm hasSession={Boolean(session)} />
        </div>
      </main>
    </>
  );
}
