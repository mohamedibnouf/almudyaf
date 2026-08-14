import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminProducts } from '@/lib/services/product.service';
import { ProductAdmin } from '@/components/admin/product-admin';

export default async function AdminProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const products = await listAdminProducts();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'المنتجات' : 'Products'}</h1>
      <ProductAdmin products={products} />
    </div>
  );
}
