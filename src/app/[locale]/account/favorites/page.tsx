import { setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { listProducts } from '@/lib/services/product.service';
import { SavedProducts } from '@/components/shop/saved-products';

export default async function AccountFavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireProfile(locale);
  const products = await listProducts({});

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'المفضلة' : 'Saved products'}</h1>
      <SavedProducts products={products} />
    </div>
  );
}
