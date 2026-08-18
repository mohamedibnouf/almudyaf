'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { signInWithPassword, signUpWithPassword } from '@/lib/actions/actions';
import { Link } from '@/i18n/routing';

interface AuthFormProps {
  mode: 'login' | 'register';
}

export function AuthForm({ mode }: AuthFormProps) {
  const t = useTranslations('auth');
  const tc = useTranslations('common');
  const te = useTranslations('errors');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  function messageFor(error?: string) {
    if (error === 'invalidCredentials') return te('invalidCredentials');
    if (error === 'authFailed') return te('authFailed');
    if (error === 'validation') return te('validation');
    return te('unexpected');
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result =
      mode === 'login'
        ? await signInWithPassword(email, password)
        : await signUpWithPassword({ fullName, email, phone, password, confirmPassword });
    if (result.error) {
      toast.error(messageFor(result.error));
      setLoading(false);
      return;
    }
    toast.success(tc('success'));
    router.push('/account');
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="space-y-4">
        {mode === 'register' && (
          <Input label={t('fullName')} value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        )}
        <Input label={t('email')} type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {mode === 'register' && (
          <Input label={t('phone')} dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />
        )}
        <Input label={t('password')} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {mode === 'register' && (
          <Input
            label={t('confirmPassword')}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        )}
        <Button type="submit" className="w-full" loading={loading}>
          {mode === 'login' ? t('loginNow') : t('createAccount')}
        </Button>
      </form>
      {mode === 'login' && (
        <p className="text-sm text-center">
          <Link href="/forgot-password" className="text-gold font-medium hover:underline">
            {t('forgotPassword')}
          </Link>
        </p>
      )}
      <p className="text-sm text-center text-muted-foreground">
        {mode === 'login' ? t('noAccount') : t('hasAccount')}{' '}
        <Link href={mode === 'login' ? '/register' : '/login'} className="text-gold font-medium hover:underline">
          {mode === 'login' ? t('createAccount') : t('loginNow')}
        </Link>
      </p>
    </div>
  );
}
