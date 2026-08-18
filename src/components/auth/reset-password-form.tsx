'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updatePassword } from '@/lib/actions/actions';
import { Link, useRouter } from '@/i18n/routing';

export function ResetPasswordForm({ hasSession }: { hasSession: boolean }) {
  const t = useTranslations('auth');
  const te = useTranslations('errors');
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!hasSession) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-muted-foreground leading-relaxed">{t('resetInvalid')}</p>
        <Link href="/forgot-password" className="text-gold font-medium hover:underline">
          {t('forgotPassword')}
        </Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await updatePassword(password, confirmPassword);
    setLoading(false);
    if (result.error) {
      toast.error(result.error === 'passwordMatch' ? t('passwordMatch') : te(result.error as never) || te('unexpected'));
      return;
    }
    toast.success(t('resetSuccess'));
    router.push('/account');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label={t('newPassword')}
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={6}
      />
      <Input
        label={t('confirmPassword')}
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        minLength={6}
      />
      <Button type="submit" className="w-full" loading={loading}>
        {t('updatePassword')}
      </Button>
    </form>
  );
}
