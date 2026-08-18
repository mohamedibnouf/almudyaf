'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { requestPasswordReset } from '@/lib/actions/actions';
import { Link } from '@/i18n/routing';

export function ForgotPasswordForm() {
  const t = useTranslations('auth');
  const te = useTranslations('errors');
  const locale = useLocale();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await requestPasswordReset(email, locale);
    setLoading(false);
    if (result.error) {
      toast.error(result.error === 'validation' ? te('validation') : te('unexpected'));
      return;
    }
    setSent(true);
  }

  if (sent) {
    return <p className="text-center text-muted-foreground leading-relaxed">{t('resetSent')}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label={t('email')}
        type="email"
        dir="ltr"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Button type="submit" className="w-full" loading={loading}>
        {t('sendReset')}
      </Button>
      <p className="text-sm text-center">
        <Link href="/login" className="text-gold font-medium hover:underline">
          {t('loginNow')}
        </Link>
      </p>
    </form>
  );
}
