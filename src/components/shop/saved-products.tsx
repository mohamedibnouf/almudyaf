'use client';

import { useTranslations } from 'next-intl';
import type { Product } from '@/types/database';
import { ProductCard } from '@/components/shop/product-card';
import { useFavoriteIds } from '@/components/shop/favorite-button';

export function SavedProducts({ products }: { products: Product[] }) {
  const t = useTranslations('account');
  const ids = useFavoriteIds();
  const saved = products.filter((product) => ids.includes(product.id));

  if (saved.length === 0) {
    return <p className="text-muted-foreground">{t('noOrders')}</p>;
  }

  return (
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {saved.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
