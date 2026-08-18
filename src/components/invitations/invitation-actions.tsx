'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Copy, MessageCircle, CalendarPlus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Invitation } from '@/types/database';
import { siteConfig } from '@/config/site';
import { generateWhatsAppShareUrl, generateInvitationShareMessage } from '@/lib/utils/whatsapp';
import { generateGoogleCalendarUrl, generateIcsContent } from '@/lib/utils/calendar';
import { toast } from 'sonner';

interface InvitationActionsProps {
  invitation: Invitation;
  locale: string;
}

export function InvitationActions({ invitation, locale }: InvitationActionsProps) {
  const t = useTranslations('invitation');
  const [copied, setCopied] = useState(false);

  const url = `${siteConfig.url}/${locale}/${siteConfig.invitationPath}/${invitation.slug}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success(t('copyLink'));
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const message = generateInvitationShareMessage(
      invitation.title,
      invitation.host_name,
      url,
      locale as 'ar' | 'en'
    );
    window.open(generateWhatsAppShareUrl(message), '_blank');
  };

  const handleCalendar = () => {
    if (!invitation.event_date) return;
    const calUrl = generateGoogleCalendarUrl({
      title: invitation.title,
      description: invitation.description || undefined,
      location: invitation.location || undefined,
      startDate: invitation.event_date,
      startTime: invitation.event_time || undefined,
    });
    window.open(calUrl, '_blank');
  };

  const handleDownloadIcs = () => {
    if (!invitation.event_date) return;
    const ics = generateIcsContent({
      title: invitation.title,
      description: invitation.description || undefined,
      location: invitation.location || undefined,
      startDate: invitation.event_date,
      startTime: invitation.event_time || undefined,
    });
    const blob = new Blob([ics], { type: 'text/calendar' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${invitation.slug}.ics`;
    link.click();
  };

  return (
    <div className="flex flex-wrap gap-3 justify-center">
      <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        {t('copyLink')}
      </Button>
      <Button variant="outline" size="sm" onClick={handleWhatsApp} className="gap-2">
        <MessageCircle className="w-4 h-4" />
        {t('shareWhatsApp')}
      </Button>
      {invitation.event_date && (
        <>
          <Button variant="outline" size="sm" onClick={handleCalendar} className="gap-2">
            <CalendarPlus className="w-4 h-4" />
            {t('addToCalendar')}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDownloadIcs}>
            ICS
          </Button>
        </>
      )}
    </div>
  );
}
