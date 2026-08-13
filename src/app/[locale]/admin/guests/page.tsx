import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { Pagination } from '@/components/ui/pagination';
import { pageRange, PAGE_SIZE, totalPages } from '@/lib/utils/pagination';
import type { Guest } from '@/types/database';

export default async function AdminGuestsPage({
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
  const { from, to } = pageRange(current);
  const supabase = await createClient();
  const { data, count } = await supabase
    .from('guests')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('guests')}</h1>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {(data as Guest[] | null)?.map((guest) => (
          <div key={guest.id} className="p-4 flex justify-between">
            <div>
              <p className="font-medium">{guest.name}</p>
              <p className="text-xs text-muted-foreground">{guest.phone}</p>
            </div>
            <span className="text-xs text-gold">{guest.rsvp_status}</span>
          </div>
        ))}
      </div>
      <Pagination page={current} totalPages={totalPages(count || 0, PAGE_SIZE)} href={(p) => `/admin/guests?page=${p}`} />
    </div>
  );
}
