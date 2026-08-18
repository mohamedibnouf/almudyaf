export type DomainErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'validation'
  | 'notFound'
  | 'mixedOrder'
  | 'productUnavailable'
  | 'productNotSale'
  | 'productNotRental'
  | 'quantityUnavailable'
  | 'minimumQuantity'
  | 'invalidRentalDates'
  | 'pickupRequiresBranch'
  | 'deliveryRequiresAddress'
  | 'pickupSlotUnavailable'
  | 'pickupSlotFull'
  | 'pickupSlotBranchMismatch'
  | 'invalidStatus'
  | 'invalidRole'
  | 'insufficientInventory'
  | 'cannotSelfAssign'
  | 'taskNotAssigned';

export class DomainError extends Error {
  readonly code: DomainErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(code: DomainErrorCode, message?: string, details?: Record<string, unknown>) {
    super(message ?? code);
    this.name = 'DomainError';
    this.code = code;
    this.details = details;
  }
}

export function isDomainError(error: unknown): error is DomainError {
  return error instanceof DomainError;
}
