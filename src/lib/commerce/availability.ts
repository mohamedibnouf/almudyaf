import type { InventoryReservation, Product } from '@/types/database';

export function rangesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA < endB && startB < endA;
}

export function availableQuantity(
  product: Product,
  reservations: InventoryReservation[],
  startDate?: string,
  endDate?: string
): number {
  const blocked = product.damaged_quantity + product.maintenance_quantity;
  const baseline = product.stock_quantity - blocked;

  if (!startDate || !endDate) {
    return Math.max(0, baseline - product.reserved_quantity - product.rented_quantity);
  }

  const overlapping = reservations
    .filter((reservation) =>
      reservation.product_id === product.id &&
      (reservation.status === 'reserved' || reservation.status === 'active') &&
      rangesOverlap(startDate, endDate, reservation.start_date, reservation.end_date)
    )
    .reduce((sum, reservation) => sum + reservation.quantity, 0);

  return Math.max(0, baseline - overlapping);
}

export function canFulfill(
  product: Product,
  reservations: InventoryReservation[],
  quantity: number,
  startDate?: string,
  endDate?: string
): boolean {
  return quantity > 0 && availableQuantity(product, reservations, startDate, endDate) >= quantity;
}
