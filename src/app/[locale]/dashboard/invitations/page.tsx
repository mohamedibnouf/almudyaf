import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { requireProfile } from '@/lib/auth/guards';
import { getUserInvitations } from '@/lib/services/invitation.service';
import { PAGE_SIZE, totalPages } from '@/lib/utils/pagination';
import { InvitationRowActions } from '@/components/dashboard/invitation-row-actions';

export default async function InvitationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  const { page } = await searchParams;
  setRequestLocale(locale);
  await requireProfile(locale);
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const current = Number(page || 1);
  const { data, count } = await getUserInvitations(current);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">{t('invitations')}</h1>
        <Link href="/dashboard/invitations/new"><Button>{t('createInvitation')}</Button></Link>
      </div>
      {data.length === 0 ? (
        <EmptyState icon={Mail} title={t('noInvitations')} description={t('noInvitationsDesc')} />
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted-foreground border-b border-border">
              <tr>
                <th className="text-start p-4">{tc('status')}</th>
                <th className="text-start p-4"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((invitation) => (
                <tr key={invitation.id} className="border-b border-border last:border-0">
                  <td className="p-4">
                    <Link href={`/dashboard/invitations/${invitation.id}`} className="font-medium hover:text-gold">
                      {invitation.title}
                    </Link>
                    <p className="text-xs text-muted-foreground mt-1">{invitation.host_name}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-xs rounded-full px-3 py-1 bg-gold/10 text-gold">{invitation.status}</span>
                      <InvitationRowActions id={invitation.id} slug={invitation.slug} status={invitation.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={current} totalPages={totalPages(count, PAGE_SIZE)} href={(p) => `/dashboard/invitations?page=${p}`} />
    </div>
  );
}
