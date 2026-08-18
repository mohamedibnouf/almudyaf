import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { AuthForm } from '@/components/auth/auth-form';

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md p-8 rounded-2xl bg-card border border-border">
          <h1 className="text-2xl font-bold mb-2 text-center">{t('registerTitle')}</h1>
          <p className="text-muted-foreground text-center mb-8">{t('registerSubtitle')}</p>
          <AuthForm mode="register" />
        </div>
      </main>
    </>
  );
}
