'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { rsvpSchema, type RsvpInput } from '@/lib/validations/schemas';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils/cn';

interface RSVPFormProps {
  invitationId: string;
  guestId?: string;
  defaultName?: string;
}

export function RSVPForm({ invitationId, guestId, defaultName }: RSVPFormProps) {
  const t = useTranslations('rsvp');
  const tv = useTranslations('validation');
  const [submitted, setSubmitted] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<RsvpInput>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      name: defaultName || '',
      rsvp_status: 'attending',
      attendees_count: 1,
    },
  });

  const status = watch('rsvp_status');

  const onSubmit = async (data: RsvpInput) => {
    const payload = {
      invitation_id: invitationId,
      name: data.name,
      phone: data.phone || null,
      rsvp_status: data.rsvp_status,
      attendees_count: data.rsvp_status === 'attending' ? (data.attendees_count || 1) : 0,
      notes: data.notes || null,
      responded_at: new Date().toISOString(),
    };

    let error;
    if (guestId) {
      ({ error } = await supabase.from('guests').update(payload).eq('id', guestId));
    } else {
      ({ error } = await supabase.from('guests').insert(payload));
    }

    if (error) {
      toast.error(t('submit'));
      return;
    }

    setSubmitted(true);
    toast.success(
      data.rsvp_status === 'not_attending' ? t('successDeclined') : t('success')
    );
  };

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">✓</span>
        </div>
        <p className="text-lg font-medium">{t('success')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={t('name')}
        {...register('name')}
        error={errors.name ? tv('required') : undefined}
      />
      <Input
        label={t('phone')}
        {...register('phone')}
        dir="ltr"
      />

      <div>
        <label className="block text-sm font-medium mb-2">{t('attendance')}</label>
        <div className="grid grid-cols-3 gap-2">
          {(['attending', 'not_attending', 'maybe'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setValue('rsvp_status', s)}
              className={cn(
                'py-2.5 px-3 rounded-xl text-sm font-medium border transition-all',
                status === s
                  ? 'border-gold bg-gold/10 text-gold'
                  : 'border-border hover:border-gold/30'
              )}
            >
              {t(s === 'not_attending' ? 'notAttending' : s)}
            </button>
          ))}
        </div>
      </div>

      {status === 'attending' && (
        <Input
          label={t('attendees')}
          type="number"
          min={1}
          {...register('attendees_count', { valueAsNumber: true })}
        />
      )}

      <Textarea label={t('notes')} {...register('notes')} />

      <Button type="submit" className="w-full" loading={isSubmitting}>
        {t('submit')}
      </Button>
    </form>
  );
}
