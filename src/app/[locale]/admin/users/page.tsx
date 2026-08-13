import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminUsers } from '@/lib/services/invitation.service';
import { Pagination } from '@/components/ui/pagination';
import { PAGE_SIZE, totalPages } from '@/lib/utils/pagination';
import { AdminUserActions } from '@/components/admin/user-actions';

export default async function AdminUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { page, q } = await searchParams;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const current = Number(page || 1);
  const { data, count } = await listAdminUsers(current, q || '');

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('users')}</h1>
      <form className="mb-4">
        <input name="q" defaultValue={q} className="rounded-xl border border-border px-4 py-2 bg-background" />
      </form>
      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <tbody>
            {data.map((user) => (
              <tr key={user.id} className="border-b border-border last:border-0">
                <td className="p-4">
                  <p className="font-medium">{user.full_name || user.user_id}</p>
                  <p className="text-xs text-muted-foreground">{user.role} · {user.status}</p>
                </td>
                <td className="p-4 text-end">
                  <AdminUserActions id={user.id} status={user.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={current} totalPages={totalPages(count, PAGE_SIZE)} href={(p) => `/admin/users?page=${p}`} />
    </div>
  );
}
