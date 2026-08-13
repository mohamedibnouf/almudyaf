'use client';

import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Invitation, ThemeConfig } from '@/types/database';
import { Countdown } from './countdown';
import { RSVPForm } from './rsvp-form';
import { InvitationActions } from './invitation-actions';

interface InvitationRendererProps {
  invitation: Invitation;
  locale: string;
}

export function InvitationTemplateRenderer({ invitation, locale }: InvitationRendererProps) {
  const t = useTranslations('invitation');
  const theme: ThemeConfig = invitation.settings?.theme ||
    invitation.invitation_templates?.theme_config || {
      background: '#F8F4EC',
      primaryColor: '#C9A227',
      secondaryColor: '#8A6A32',
    };

  return (
    <div className="min-h-screen" style={{ backgroundColor: theme.background }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="max-w-lg mx-auto min-h-screen"
      >
        {/* Header ornament */}
        <div className="pt-12 pb-6 px-6 text-center">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 64 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="h-0.5 mx-auto mb-6"
            style={{ backgroundColor: theme.primaryColor }}
          />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-sm mb-2 opacity-60"
            style={{ color: theme.secondaryColor }}
          >
            {t('youAreInvited')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-3xl font-bold mb-2"
            style={{ color: theme.primaryColor }}
          >
            {invitation.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-lg"
            style={{ color: theme.secondaryColor }}
          >
            {invitation.host_name} {t('hostedBy')}
          </motion.p>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 64 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="h-0.5 mx-auto mt-6"
            style={{ backgroundColor: theme.primaryColor }}
          />
        </div>

        {/* Cover */}
        {invitation.cover_image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mx-6 rounded-2xl overflow-hidden aspect-video mb-8"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={invitation.cover_image} alt={invitation.title} className="w-full h-full object-cover" />
          </motion.div>
        )}

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="px-6 space-y-4 mb-8"
        >
          {invitation.event_date && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white/50 dark:bg-black/20">
              <Calendar className="w-5 h-5" style={{ color: theme.primaryColor }} />
              <span>{new Date(invitation.event_date).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
              })}</span>
            </div>
          )}
          {invitation.event_time && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white/50 dark:bg-black/20">
              <Clock className="w-5 h-5" style={{ color: theme.primaryColor }} />
              <span dir="ltr">{invitation.event_time.slice(0, 5)}</span>
            </div>
          )}
          {invitation.location && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white/50 dark:bg-black/20">
              <MapPin className="w-5 h-5" style={{ color: theme.primaryColor }} />
              <div>
                <p className="font-medium">{invitation.location}</p>
                {invitation.address && (
                  <p className="text-sm opacity-70">{invitation.address}</p>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Description */}
        {invitation.description && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="px-6 text-center leading-relaxed opacity-80 mb-8"
          >
            {invitation.description}
          </motion.p>
        )}

        {/* Countdown */}
        {invitation.event_date && invitation.settings?.showCountdown !== false && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="px-6 mb-8"
          >
            <h3 className="text-center font-semibold mb-4" style={{ color: theme.primaryColor }}>
              {t('countdown')}
            </h3>
            <Countdown targetDate={invitation.event_date} targetTime={invitation.event_time || undefined} />
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="px-6 mb-8"
        >
          <InvitationActions invitation={invitation} locale={locale} />
        </motion.div>

        {/* Map */}
        {invitation.map_url && invitation.settings?.showMap !== false && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
            className="px-6 mb-8"
          >
            <iframe
              src={invitation.map_url}
              className="w-full h-48 rounded-xl border-0"
              loading="lazy"
              title="Map"
            />
          </motion.div>
        )}

        {/* Gallery */}
        {invitation.settings?.gallery && invitation.settings.gallery.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-6 mb-8 grid grid-cols-2 gap-3"
          >
            {invitation.settings.gallery.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="rounded-xl w-full h-32 object-cover" />
            ))}
          </motion.div>
        )}

        {/* RSVP */}
        {invitation.settings?.allowRsvp !== false && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
            className="mx-6 mb-12 p-6 rounded-2xl bg-white/60 dark:bg-black/30 border border-white/20"
          >
            <h3 className="text-xl font-bold text-center mb-6" style={{ color: theme.primaryColor }}>
              {t('rsvp')}
            </h3>
            <RSVPForm invitationId={invitation.id} />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
