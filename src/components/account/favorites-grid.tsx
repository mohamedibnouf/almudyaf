'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ProductCard } from '@/components/catalog/product-card';
import { CatalogSkeleton } from '@/components/catalog/skeletons';
import { FAVORITES_STORAGE_KEY } from '@/lib/demo/constants';
import type { Product } from '@/types/database';

export function FavoritesGrid() {
  const t = useTranslations('account');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      const ids: string[] = raw ? JSON.parse(raw) as string[] : [];
      if (ids.length === 0) {
        if (!cancelled) {
          setProducts([]);
          setLoading(false);
        }
        return;
      }
      const response = await fetch(`/api/v1/products?ids=${ids.join(',')}`);
      const data = await response.json() as { items?: Product[] };
      if (!cancelled) {
        setProducts(data.items || []);
        setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <CatalogSkeleton />;
  if (products.length === 0) return <p className="text-muted-foreground">{t('emptyFavorites')}</p>;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} channel={product.offering_type} />
      ))}
    </div>
  );
}
