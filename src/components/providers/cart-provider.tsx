'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { RentalCartItem, SaleCartItem } from '@/lib/domain/cart/rules';
import { canAddProductToChannel } from '@/lib/domain/cart/rules';
import { RENTAL_CART_STORAGE_KEY, SALE_CART_STORAGE_KEY } from '@/lib/demo/constants';
import type { OfferingType } from '@/types/database';

interface CartContextValue {
  saleItems: SaleCartItem[];
  rentalItems: RentalCartItem[];
  addSaleItem: (item: SaleCartItem, otherCartOccupied: boolean) => { ok: true; separateNotice: boolean } | { ok: false; reason: 'mixed' };
  addRentalItem: (item: RentalCartItem, otherCartOccupied: boolean) => { ok: true; separateNotice: boolean } | { ok: false; reason: 'mixed' };
  updateSaleQuantity: (productId: string, quantity: number) => void;
  updateRentalQuantity: (productId: string, startDate: string, endDate: string, quantity: number) => void;
  removeSaleItem: (productId: string) => void;
  removeRentalItem: (productId: string, startDate: string, endDate: string) => void;
  clearSale: () => void;
  clearRental: () => void;
  saleCount: number;
  rentalCount: number;
  count: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [saleItems, setSaleItems] = useState<SaleCartItem[]>([]);
  const [rentalItems, setRentalItems] = useState<RentalCartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saleRaw = localStorage.getItem(SALE_CART_STORAGE_KEY);
        const rentalRaw = localStorage.getItem(RENTAL_CART_STORAGE_KEY);
        if (saleRaw) setSaleItems(JSON.parse(saleRaw) as SaleCartItem[]);
        if (rentalRaw) setRentalItems(JSON.parse(rentalRaw) as RentalCartItem[]);
      } catch {
        setSaleItems([]);
        setRentalItems([]);
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(SALE_CART_STORAGE_KEY, JSON.stringify(saleItems));
    localStorage.setItem(RENTAL_CART_STORAGE_KEY, JSON.stringify(rentalItems));
  }, [saleItems, rentalItems, ready]);

  const addSaleItem = useCallback((item: SaleCartItem, otherCartOccupied: boolean) => {
    if (!canAddProductToChannel('sale', 'sale')) return { ok: false as const, reason: 'mixed' as const };
    setSaleItems((current) => {
      const index = current.findIndex((line) => line.productId === item.productId);
      if (index === -1) return [...current, item];
      const next = [...current];
      next[index] = { ...next[index], quantity: next[index].quantity + item.quantity };
      return next;
    });
    return { ok: true as const, separateNotice: otherCartOccupied };
  }, []);

  const addRentalItem = useCallback((item: RentalCartItem, otherCartOccupied: boolean) => {
    setRentalItems((current) => {
      const index = current.findIndex(
        (line) =>
          line.productId === item.productId &&
          line.startDate === item.startDate &&
          line.endDate === item.endDate
      );
      if (index === -1) return [...current, item];
      const next = [...current];
      next[index] = { ...next[index], quantity: next[index].quantity + item.quantity };
      return next;
    });
    return { ok: true as const, separateNotice: otherCartOccupied };
  }, []);

  const updateSaleQuantity = useCallback((productId: string, quantity: number) => {
    setSaleItems((current) =>
      current.map((line) => (line.productId === productId ? { ...line, quantity } : line)).filter((line) => line.quantity > 0)
    );
  }, []);

  const updateRentalQuantity = useCallback((productId: string, startDate: string, endDate: string, quantity: number) => {
    setRentalItems((current) =>
      current
        .map((line) =>
          line.productId === productId && line.startDate === startDate && line.endDate === endDate
            ? { ...line, quantity }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  }, []);

  const removeSaleItem = useCallback((productId: string) => {
    setSaleItems((current) => current.filter((line) => line.productId !== productId));
  }, []);

  const removeRentalItem = useCallback((productId: string, startDate: string, endDate: string) => {
    setRentalItems((current) =>
      current.filter((line) => !(line.productId === productId && line.startDate === startDate && line.endDate === endDate))
    );
  }, []);

  const clearSale = useCallback(() => setSaleItems([]), []);
  const clearRental = useCallback(() => setRentalItems([]), []);

  const value = useMemo(
    () => ({
      saleItems,
      rentalItems,
      addSaleItem,
      addRentalItem,
      updateSaleQuantity,
      updateRentalQuantity,
      removeSaleItem,
      removeRentalItem,
      clearSale,
      clearRental,
      saleCount: saleItems.reduce((sum, line) => sum + line.quantity, 0),
      rentalCount: rentalItems.reduce((sum, line) => sum + line.quantity, 0),
      count: saleItems.reduce((sum, line) => sum + line.quantity, 0) + rentalItems.reduce((sum, line) => sum + line.quantity, 0),
    }),
    [saleItems, rentalItems, addSaleItem, addRentalItem, updateSaleQuantity, updateRentalQuantity, removeSaleItem, removeRentalItem, clearSale, clearRental]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}

export function useChannelCart(channel: OfferingType) {
  const cart = useCart();
  return channel === 'sale'
    ? { count: cart.saleCount, occupied: cart.saleItems.length > 0 }
    : { count: cart.rentalCount, occupied: cart.rentalItems.length > 0 };
}
