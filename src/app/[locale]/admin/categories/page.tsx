import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminCategories } from '@/lib/services/invitation.service';
import { CategoryAdmin } from '@/components/admin/category-admin';

export default async function AdminCategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const categories = await listAdminCategories();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('categories')}</h1>
      <CategoryAdmin categories={categories} />
    </div>
  );
}
