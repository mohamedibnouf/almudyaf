import type { InventoryReservation, InventorySnapshot, Product } from '@/types/database';
import { datesOverlap } from '@/lib/utils/money';

export function overlappingReservedQuantity(
  reservations: InventoryReservation[],
  productId: string,
  startDate?: string,
  endDate?: string
): { reserved: number; rented: number } {
  const relevant = reservations.filter((reservation) => {
    if (reservation.product_id !== productId) return false;
    if (reservation.status === 'released' || reservation.status === 'completed') return false;
    if (startDate && endDate) {
      return datesOverlap(reservation.start_date, reservation.end_date, startDate, endDate);
    }
    return reservation.status === 'reserved' || reservation.status === 'active';
  });

  return {
    reserved: relevant.filter((r) => r.status === 'reserved').reduce((sum, r) => sum + r.quantity, 0),
    rented: relevant.filter((r) => r.status === 'active').reduce((sum, r) => sum + r.quantity, 0),
  };
}

export function computeInventorySnapshot(
  product: Product,
  reservations: InventoryReservation[],
  startDate?: string,
  endDate?: string
): InventorySnapshot {
  const { reserved, rented } = overlappingReservedQuantity(
    reservations,
    product.id,
    startDate,
    endDate
  );
  const blocked = reserved + rented + product.damaged_quantity + product.maintenance_quantity;
  const available = Math.max(0, product.stock_quantity - blocked);

  return {
    product_id: product.id,
    total: product.stock_quantity,
    available,
    reserved,
    rented,
    damaged: product.damaged_quantity,
    maintenance: product.maintenance_quantity,
  };
}

export function canReserveQuantity(available: number, quantity: number): boolean {
  return quantity > 0 && available >= quantity;
}
