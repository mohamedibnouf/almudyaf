'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { signIn, signUp, requestPasswordReset, updatePassword } from '@/lib/actions/auth';
import { appConfig } from '@/lib/config/app-config';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthForm({ mode }: { mode: AuthMode }) {
  const t = useTranslations('auth');
  const tv = useTranslations('validation');
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (appConfig.isDemoMode) {
    return (
      <div className="rounded-2xl border border-gold/30 bg-gold/5 px-4 py-5 text-center space-y-2">
        <p className="font-medium text-gold">{t('demoTitle')}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">{t('demoBody')}</p>
      </div>
    );
  }

  const onSubmit = async (formData: FormData) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    let result: { error?: string; success?: boolean } = {};
    if (mode === 'login') result = await signIn(formData);
    if (mode === 'register') result = await signUp(formData);
    if (mode === 'forgot') result = await requestPasswordReset(formData);
    if (mode === 'reset') result = await updatePassword(formData);
    setLoading(false);

    if (result.error) {
      setError(result.error === 'validation' ? tv('required') : result.error);
      return;
    }

    if (mode === 'login' || mode === 'reset') {
        router.push('/account');
      router.refresh();
      return;
    }
    setSuccess(t('verifyEmail'));
  };

  return (
    <form action={onSubmit} className="space-y-4">
      {mode === 'register' && (
        <>
          <Input name="fullName" label={t('fullName')} required />
          <Input name="phone" label={t('phone')} dir="ltr" />
        </>
      )}
      {mode !== 'reset' && <Input name="email" type="email" label={t('email')} required dir="ltr" />}
      {(mode === 'login' || mode === 'register' || mode === 'reset') && (
        <Input name="password" type="password" label={t('password')} required />
      )}
      {(mode === 'register' || mode === 'reset') && (
        <Input name="confirmPassword" type="password" label={t('confirmPassword')} required />
      )}
      {error && <p className="text-sm text-error">{error}</p>}
      {success && <p className="text-sm text-success">{success}</p>}
      <Button type="submit" className="w-full" loading={loading}>
        {mode === 'login' && t('loginNow')}
        {mode === 'register' && t('createAccount')}
        {mode === 'forgot' && t('sendReset')}
        {mode === 'reset' && t('resetPassword')}
      </Button>
    </form>
  );
}
