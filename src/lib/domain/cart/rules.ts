import type { OfferingType } from '@/types/database';
import { DomainError } from '@/lib/domain/errors';

export interface SaleCartItem {
  productId: string;
  quantity: number;
}

export interface RentalCartItem {
  productId: string;
  quantity: number;
  startDate: string;
  endDate: string;
}

export function assertCartChannel(channel: OfferingType, productOffering: OfferingType) {
  if (channel !== productOffering) {
    throw new DomainError('mixedOrder', 'saleAndRentalAreSeparate');
  }
}

export function canAddProductToChannel(channel: OfferingType, productOffering: OfferingType) {
  return channel === productOffering;
}

export function rentalDatesAreValid(startDate: string, endDate: string, today = new Date().toISOString().slice(0, 10)) {
  return Boolean(startDate && endDate && endDate > startDate && startDate >= today);
}
