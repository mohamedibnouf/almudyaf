import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminMessages } from '@/lib/services/invitation.service';
import { MessageAdmin } from '@/components/admin/message-admin';
import { Pagination } from '@/components/ui/pagination';
import { PAGE_SIZE, totalPages } from '@/lib/utils/pagination';

export default async function AdminMessagesPage({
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
  const { data, count } = await listAdminMessages(current);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('messages')}</h1>
      <MessageAdmin messages={data} />
      <Pagination page={current} totalPages={totalPages(count, PAGE_SIZE)} href={(p) => `/admin/messages?page=${p}`} />
    </div>
  );
}
