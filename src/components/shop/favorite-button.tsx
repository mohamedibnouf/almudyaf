'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { createBrowserStore } from '@/lib/utils/browser-store';

export const FAVORITES_KEY = 'almudyaf-favorites';
const favoritesStore = createBrowserStore<string[]>(FAVORITES_KEY, []);

export function readFavoriteIds(): string[] {
  return favoritesStore.getSnapshot();
}

export function FavoriteButton({ productId }: { productId: string }) {
  const ids = useSyncExternalStore(
    favoritesStore.subscribe,
    favoritesStore.getSnapshot,
    favoritesStore.getServerSnapshot
  );
  const saved = ids.includes(productId);

  const toggle = useCallback(() => {
    favoritesStore.set((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  }, [productId]);

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn('rounded-full border border-border p-2', saved && 'border-gold text-gold')}
      aria-label="إضافة للمفضلة"
    >
      <Heart className={cn('w-4 h-4', saved && 'fill-gold')} />
    </button>
  );
}

export function useFavoriteIds() {
  const ids = useSyncExternalStore(
    favoritesStore.subscribe,
    favoritesStore.getSnapshot,
    favoritesStore.getServerSnapshot
  );
  return useMemo(() => ids, [ids]);
}
