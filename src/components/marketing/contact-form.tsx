'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { submitContact } from '@/lib/actions/actions';

export function ContactForm() {
  const t = useTranslations('contact');
  const tv = useTranslations('validation');
  const te = useTranslations('errors');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await submitContact(formData);
    setLoading(false);

    if (result.error) {
      toast.error(result.error === 'validation' ? tv('required') : te('unexpected'));
      return;
    }

    setSent(true);
    toast.success(t('success'));
  }

  if (sent) {
    return (
      <div className="text-center py-10 rounded-2xl border border-border bg-card">
        <p className="text-lg font-medium">{t('success')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label={t('name')} name="name" required />
      <Input label={t('email')} name="email" type="email" dir="ltr" required />
      <Input label={t('phone')} name="phone" dir="ltr" />
      <Input label={t('subject')} name="subject" required />
      <Textarea label={t('message')} name="message" required />
      <Button type="submit" className="w-full" loading={loading}>
        {t('send')}
      </Button>
    </form>
  );
}
