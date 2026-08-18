import type { ItemType, OrderTotals, OrderType } from '@/types/database';
import { siteConfig } from '@/config/site';
import { rentalDays } from '@/lib/utils/money';
import { DomainError } from '@/lib/domain/errors';

export function asItemType(value: string | undefined): ItemType {
  if (value === 'purchase' || value === 'sale') return 'sale';
  return 'rental';
}

export function calculateLineSubtotal(
  unitPrice: number,
  quantity: number,
  itemType: ItemType | 'purchase',
  startDate?: string,
  endDate?: string
): { days: number; subtotal: number } {
  const type = asItemType(itemType);
  if (type === 'sale') {
    return { days: 0, subtotal: unitPrice * quantity };
  }
  const days = startDate && endDate ? rentalDays(startDate, endDate) : 1;
  return { days, subtotal: unitPrice * quantity * days };
}

export function calculateTotals(
  lines: { itemType?: ItemType | 'purchase'; item_type?: ItemType | 'purchase'; subtotal: number }[],
  deliveryFee = 0
): OrderTotals {
  const rentalSubtotal = lines
    .filter((l) => asItemType(l.itemType || l.item_type) === 'rental')
    .reduce((s, l) => s + l.subtotal, 0);
  const saleSubtotal = lines
    .filter((l) => asItemType(l.itemType || l.item_type) === 'sale')
    .reduce((s, l) => s + l.subtotal, 0);
  const subtotal = rentalSubtotal + saleSubtotal;
  const deposit = Math.round(rentalSubtotal * siteConfig.rentalDepositRate);
  const discount = 0;
  const vat = Math.round((subtotal - discount) * siteConfig.vatRate);
  const total = subtotal - discount + vat + deposit + deliveryFee;
  return {
    rentalSubtotal,
    purchaseSubtotal: saleSubtotal,
    saleSubtotal,
    subtotal,
    deposit,
    discount,
    vat,
    deliveryFee,
    total,
  };
}

export function resolveOrderType(
  items: { itemType?: ItemType | 'purchase'; item_type?: ItemType | 'purchase' }[]
): OrderType {
  const types = new Set(items.map((i) => asItemType(i.itemType || i.item_type)));
  if (types.size === 0) throw new DomainError('validation');
  if (types.has('rental') && types.has('sale')) throw new DomainError('mixedOrder');
  return types.has('rental') ? 'rental' : 'sale';
}
