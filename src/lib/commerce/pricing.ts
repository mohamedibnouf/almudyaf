import { siteConfig } from '@/config/site';
import type { OrderItemType, Product } from '@/types/database';

export interface PricedLine {
  productId: string;
  itemType: OrderItemType;
  quantity: number;
  unitPrice: number;
  rentalDays: number | null;
  subtotal: number;
  rentalStartDate: string | null;
  rentalEndDate: string | null;
}

export interface CartDraftItem {
  productId: string;
  itemType: OrderItemType;
  quantity: number;
  rentalStartDate?: string;
  rentalEndDate?: string;
}

export interface OrderTotals {
  rentalSubtotal: number;
  purchaseSubtotal: number;
  subtotal: number;
  discount: number;
  deposit: number;
  vat: number;
  total: number;
  orderType: 'rental' | 'purchase' | 'mixed';
}

export function rentalDayCount(startDate: string, endDate: string): number {
  const start = Date.parse(startDate);
  const end = Date.parse(endDate);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 0;
  }
  return Math.max(1, Math.round((end - start) / 86_400_000));
}

export function unitPriceFor(product: Product, itemType: OrderItemType): number | null {
  if (itemType === 'rental') {
    return product.rental_enabled ? product.rental_price : null;
  }
  return product.purchase_enabled ? product.purchase_price : null;
}

export function priceLine(product: Product, item: CartDraftItem): PricedLine | { error: string } {
  if (item.quantity <= 0) {
    return { error: 'invalid-quantity' };
  }

  if (item.itemType === 'rental') {
    if (!product.rental_enabled || product.rental_price == null) {
      return { error: 'rental-unavailable' };
    }
    if (item.quantity < product.minimum_rental_quantity) {
      return { error: 'min-rental-quantity' };
    }
    if (!item.rentalStartDate || !item.rentalEndDate) {
      return { error: 'rental-dates-required' };
    }
    const days = rentalDayCount(item.rentalStartDate, item.rentalEndDate);
    if (days < 1) {
      return { error: 'invalid-rental-dates' };
    }
    return {
      productId: product.id,
      itemType: 'rental',
      quantity: item.quantity,
      unitPrice: product.rental_price,
      rentalDays: days,
      subtotal: product.rental_price * item.quantity * days,
      rentalStartDate: item.rentalStartDate,
      rentalEndDate: item.rentalEndDate,
    };
  }

  if (!product.purchase_enabled || product.purchase_price == null) {
    return { error: 'purchase-unavailable' };
  }

  return {
    productId: product.id,
    itemType: 'purchase',
    quantity: item.quantity,
    unitPrice: product.purchase_price,
    rentalDays: null,
    subtotal: product.purchase_price * item.quantity,
    rentalStartDate: null,
    rentalEndDate: null,
  };
}

export function summarizeLines(lines: PricedLine[], discount = 0): OrderTotals {
  const rentalSubtotal = lines
    .filter((line) => line.itemType === 'rental')
    .reduce((sum, line) => sum + line.subtotal, 0);
  const purchaseSubtotal = lines
    .filter((line) => line.itemType === 'purchase')
    .reduce((sum, line) => sum + line.subtotal, 0);
  const subtotal = rentalSubtotal + purchaseSubtotal;
  const safeDiscount = Math.min(Math.max(0, discount), subtotal);
  const deposit = Math.round(rentalSubtotal * siteConfig.rentalDepositRate);
  const vat = Math.round((subtotal - safeDiscount) * siteConfig.vatRate);
  const hasRental = rentalSubtotal > 0;
  const hasPurchase = purchaseSubtotal > 0;
  const orderType = hasRental && hasPurchase ? 'mixed' : hasRental ? 'rental' : 'purchase';

  return {
    rentalSubtotal,
    purchaseSubtotal,
    subtotal,
    discount: safeDiscount,
    deposit,
    vat,
    total: subtotal - safeDiscount + vat,
    orderType,
  };
}

export function formatSar(amount: number, locale: string): string {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-SA' : 'en-SA', {
    maximumFractionDigits: 0,
  }).format(amount);
  return locale === 'ar' ? `${formatted} ريال` : `SAR ${formatted}`;
}
