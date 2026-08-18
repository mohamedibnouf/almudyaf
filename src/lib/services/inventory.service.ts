import type { InventoryReservation, InventorySnapshot, Product } from '@/types/database';
import { getRepositories } from '@/lib/domain/context';
import { computeInventorySnapshot } from '@/lib/domain/inventory/availability';
import { checkRentalAvailability, checkSaleAvailability } from '@/lib/domain/inventory';

export function getInventorySnapshot(
  product: Product,
  reservations: InventoryReservation[],
  startDate?: string,
  endDate?: string
): InventorySnapshot {
  return computeInventorySnapshot(product, reservations, startDate, endDate);
}

export async function getProductSnapshot(product: Product, startDate?: string, endDate?: string) {
  return getRepositories().inventory.getSnapshot(product, startDate, endDate);
}

export async function checkAvailability(
  productId: string,
  quantity: number,
  startDate?: string,
  endDate?: string
): Promise<{ ok: true; available: number } | { ok: false; available: number; message: string }> {
  const product = await getRepositories().catalog.getProductById(productId);
  if (!product) return { ok: false, available: 0, message: 'productUnavailable' };
  if (product.offering_type === 'rental') {
    return checkRentalAvailability(
      getRepositories(),
      productId,
      quantity,
      startDate || '',
      endDate || ''
    );
  }
  return checkSaleAvailability(getRepositories(), productId, quantity);
}
