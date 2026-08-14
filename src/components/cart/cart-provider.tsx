'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import type { CartDraftItem } from '@/lib/commerce/pricing';
import { createBrowserStore } from '@/lib/utils/browser-store';

const STORAGE_KEY = 'almudyaf-cart';

export type CartItem = CartDraftItem & { id: string };

interface CartContextValue {
  items: CartItem[];
  addItem: (item: CartDraftItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  count: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const cartStore = createBrowserStore<CartItem[]>(STORAGE_KEY, []);

function sameLine(a: CartDraftItem, b: CartDraftItem): boolean {
  return (
    a.productId === b.productId &&
    a.itemType === b.itemType &&
    a.rentalStartDate === b.rentalStartDate &&
    a.rentalEndDate === b.rentalEndDate
  );
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);

  const addItem = useCallback((item: CartDraftItem) => {
    cartStore.set((current) => {
      const existing = current.find((entry) => sameLine(entry, item));
      if (existing) {
        return current.map((entry) =>
          entry.id === existing.id
            ? { ...entry, quantity: entry.quantity + item.quantity }
            : entry
        );
      }
      return [...current, { ...item, id: crypto.randomUUID() }];
    });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    cartStore.set((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    cartStore.set((current) => current.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => cartStore.set([]), []);

  const value = useMemo(
    () => ({
      items,
      addItem,
      updateQuantity,
      removeItem,
      clear,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    [addItem, clear, items, removeItem, updateQuantity]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
