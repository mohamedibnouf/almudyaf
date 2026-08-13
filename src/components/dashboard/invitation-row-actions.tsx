'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { siteConfig } from '@/config/site';
import { deleteInvitation, duplicateInvitation } from '@/lib/actions/actions';
import { toast } from 'sonner';

export function InvitationRowActions({ id, slug, status }: { id: string; slug: string; status: string }) {
  const t = useTranslations('common');
  const ti = useTranslations('invitation');
  const router = useRouter();

  const copy = async () => {
    const url = `${siteConfig.url}/ar/${siteConfig.invitationPath}/${slug}`;
    await navigator.clipboard.writeText(url);
    toast.success(t('copied'));
  };

  return (
    <div className="flex gap-2 text-xs">
      <button type="button" className="text-gold" onClick={() => router.push(`/dashboard/invitations/${id}`)}>{t('preview')}</button>
      <button type="button" className="text-gold" onClick={() => router.push(`/dashboard/invitations/${id}/edit`)}>{t('edit')}</button>
      <button
        type="button"
        className="text-gold"
        onClick={async () => {
          const result = await duplicateInvitation(id);
          if (result.error) toast.error(result.error);
          else {
            toast.success(t('success'));
            router.refresh();
          }
        }}
      >
        {t('duplicate')}
      </button>
      {status === 'published' && (
        <button type="button" className="text-gold" onClick={copy}>{ti('copyLink')}</button>
      )}
      <button
        type="button"
        className="text-error"
        onClick={async () => {
          if (!confirm(ti('deleteConfirm'))) return;
          const result = await deleteInvitation(id);
          if (result.error) toast.error(result.error);
          else router.refresh();
        }}
      >
        {t('delete')}
      </button>
    </div>
  );
}
