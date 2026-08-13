import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminInvitations } from '@/lib/services/invitation.service';
import { Pagination } from '@/components/ui/pagination';
import { PAGE_SIZE, totalPages } from '@/lib/utils/pagination';

export default async function AdminInvitationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  const { page } = await searchParams;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const current = Number(page || 1);
  const { data, count } = await listAdminInvitations(current);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('invitations')}</h1>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {data.map((invitation) => (
          <div key={invitation.id} className="p-4">
            <p className="font-medium">{invitation.title}</p>
            <p className="text-xs text-muted-foreground">{invitation.status} · {invitation.slug}</p>
          </div>
        ))}
      </div>
      <Pagination page={current} totalPages={totalPages(count, PAGE_SIZE)} href={(p) => `/admin/invitations?page=${p}`} />
    </div>
  );
}
