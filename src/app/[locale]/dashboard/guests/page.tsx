import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Users } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { GuestManager } from '@/components/dashboard/guest-manager';
import { requireProfile } from '@/lib/auth/guards';
import { getUserGuests, getUserInvitations } from '@/lib/services/invitation.service';
import { PAGE_SIZE, totalPages } from '@/lib/utils/pagination';

export default async function GuestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; q?: string; status?: string }>;
}) {
  const { locale } = await params;
  const { page, q, status } = await searchParams;
  setRequestLocale(locale);
  await requireProfile(locale);
  const t = await getTranslations('dashboard');
  const current = Number(page || 1);
  const [{ data: guests, count }, { data: invitations }] = await Promise.all([
    getUserGuests(current, q || '', status || ''),
    getUserInvitations(1),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('guests')}</h1>
      {invitations.length === 0 && guests.length === 0 ? (
        <EmptyState icon={Users} title={t('noGuests')} description={t('noGuestsDesc')} />
      ) : (
        <GuestManager guests={guests} invitations={invitations} />
      )}
      <Pagination page={current} totalPages={totalPages(count, PAGE_SIZE)} href={(p) => `/dashboard/guests?page=${p}`} />
    </div>
  );
}
