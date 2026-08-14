import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminProductCategories, listAdminEventCategories } from '@/lib/services/product.service';
import { CategoryAdmin } from '@/components/admin/category-admin';

export default async function AdminCategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const productCategories = await listAdminProductCategories();
  const eventCategories = await listAdminEventCategories();

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'تصنيفات المنتجات' : 'Product categories'}</h1>
        <CategoryAdmin categories={productCategories} kind="product" />
      </div>
      <div>
        <h2 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'تصنيفات المناسبات' : 'Event categories'}</h2>
        <CategoryAdmin categories={eventCategories} kind="event" />
      </div>
    </div>
  );
}
