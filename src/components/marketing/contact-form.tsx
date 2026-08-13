'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { submitContact } from '@/lib/actions/actions';
import { toast } from 'sonner';

export function ContactForm() {
  const t = useTranslations('contact');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (formData: FormData) => {
    setLoading(true);
    const result = await submitContact(formData);
    setLoading(false);
    if (result.error) {
      toast.error(result.error === 'validation' ? result.error : result.error);
      return;
    }
    toast.success(t('success'));
    (document.getElementById('contact-form') as HTMLFormElement | null)?.reset();
  };

  return (
    <form id="contact-form" action={onSubmit} className="space-y-4">
      <Input name="name" label={t('name')} required />
      <Input name="email" type="email" label={t('email')} required dir="ltr" />
      <Input name="phone" label={t('phone')} dir="ltr" />
      <Input name="subject" label={t('subject')} required />
      <Textarea name="message" label={t('message')} required />
      <Button type="submit" className="w-full" loading={loading}>{t('send')}</Button>
    </form>
  );
}
