import { DomainError } from '@/lib/domain/errors';
import { computeInventorySnapshot } from '@/lib/domain/inventory/availability';
import type { Repositories } from '@/lib/domain/ports';

export async function checkRentalAvailability(
  repos: Repositories,
  productId: string,
  quantity: number,
  startDate: string,
  endDate: string
): Promise<{ ok: true; available: number } | { ok: false; available: number; message: string }> {
  const product = await repos.catalog.getProductById(productId);
  if (!product || !product.is_active) {
    return { ok: false, available: 0, message: 'productUnavailable' };
  }
  if (product.offering_type !== 'rental') {
    return { ok: false, available: 0, message: 'productNotRental' };
  }
  if (!startDate || !endDate || endDate <= startDate) {
    return { ok: false, available: 0, message: 'invalidRentalDates' };
  }
  if (quantity < product.minimum_rental_quantity) {
    const snapshot = await repos.inventory.getSnapshot(product, startDate, endDate);
    return { ok: false, available: snapshot.available, message: 'minimumQuantity' };
  }

  const snapshot = await repos.inventory.getSnapshot(product, startDate, endDate);
  if (quantity > snapshot.available) {
    return { ok: false, available: snapshot.available, message: 'quantityUnavailable' };
  }
  return { ok: true, available: snapshot.available };
}

export async function checkSaleAvailability(
  repos: Repositories,
  productId: string,
  quantity: number
): Promise<{ ok: true; available: number } | { ok: false; available: number; message: string }> {
  const product = await repos.catalog.getProductById(productId);
  if (!product || !product.is_active) {
    return { ok: false, available: 0, message: 'productUnavailable' };
  }
  if (product.offering_type !== 'sale') {
    return { ok: false, available: 0, message: 'productNotSale' };
  }
  const snapshot = await repos.inventory.getSnapshot(product);
  if (quantity > snapshot.available) {
    return { ok: false, available: snapshot.available, message: 'quantityUnavailable' };
  }
  return { ok: true, available: snapshot.available };
}

export async function reserveRentalInventory(
  repos: Repositories,
  input: { productId: string; orderId: string; quantity: number; startDate: string; endDate: string }
) {
  const availability = await checkRentalAvailability(
    repos,
    input.productId,
    input.quantity,
    input.startDate,
    input.endDate
  );
  if (!availability.ok) {
    throw new DomainError('insufficientInventory', availability.message, {
      available: availability.available,
    });
  }
  return repos.inventory.reserveRental(input);
}

export async function releaseRentalReservation(repos: Repositories, orderId: string) {
  return repos.inventory.releaseByOrder(orderId);
}

export { computeInventorySnapshot };
