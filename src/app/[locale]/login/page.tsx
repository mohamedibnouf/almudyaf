import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { AuthForm } from '@/components/auth/auth-form';
import { AuthShell } from '@/components/auth/auth-shell';

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <AuthShell
      title={t('loginTitle')}
      subtitle={t('loginSubtitle')}
      footer={
        <>
          {t('noAccount')}{' '}
          <Link href="/register" className="text-gold font-medium">{t('createAccount')}</Link>
        </>
      }
    >
      <AuthForm mode="login" />
      <p className="mt-4 text-center">
        <Link href="/forgot-password" className="text-sm text-gold">{t('forgotPassword')}</Link>
      </p>
    </AuthShell>
  );
}
