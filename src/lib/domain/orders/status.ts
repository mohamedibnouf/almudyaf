import type { FulfillmentMethod, OrderStatus, OrderType } from '@/types/database';
import { RENTAL_STATUSES, SALE_STATUSES } from '@/types/database';

export function isValidOrderStatus(orderType: OrderType, status: OrderStatus): boolean {
  if ((SALE_STATUSES as readonly string[]).includes(status)) return true;
  return orderType === 'rental' && (RENTAL_STATUSES as readonly string[]).includes(status);
}

export function statusesForOrderType(orderType: OrderType): readonly OrderStatus[] {
  return orderType === 'sale' ? SALE_STATUSES : RENTAL_STATUSES;
}

const SALE_TRANSITIONS: Record<string, OrderStatus[]> = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready_for_fulfillment', 'cancelled'],
  ready_for_fulfillment: ['out_for_delivery', 'ready_for_pickup', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  ready_for_pickup: ['picked_up', 'cancelled'],
  delivered: ['completed'],
  picked_up: ['completed'],
  completed: [],
  cancelled: [],
};

const RENTAL_TRANSITIONS: Record<string, OrderStatus[]> = {
  ...SALE_TRANSITIONS,
  delivered: ['active_rental'],
  picked_up: ['active_rental'],
  active_rental: ['return_due', 'return_in_progress'],
  return_due: ['return_in_progress', 'returned'],
  return_in_progress: ['returned'],
  returned: ['inspection'],
  inspection: ['completed'],
};

export function canTransitionStatus(
  orderType: OrderType,
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (!isValidOrderStatus(orderType, to)) return false;
  const table = orderType === 'sale' ? SALE_TRANSITIONS : RENTAL_TRANSITIONS;
  return (table[from] ?? []).includes(to);
}

export function fulfillmentReadyStatus(method: FulfillmentMethod): OrderStatus {
  return method === 'delivery' ? 'out_for_delivery' : 'ready_for_pickup';
}

export function customerVisibleTimeline(
  orderType: OrderType,
  fulfillmentMethod: FulfillmentMethod
): OrderStatus[] {
  const start: OrderStatus[] = ['new', 'confirmed', 'preparing', 'ready_for_fulfillment'];
  const fulfill: OrderStatus[] =
    fulfillmentMethod === 'delivery'
      ? ['out_for_delivery', 'delivered']
      : ['ready_for_pickup', 'picked_up'];
  if (orderType === 'sale') return [...start, ...fulfill, 'completed'];
  return [
    ...start,
    ...fulfill,
    'active_rental',
    'return_due',
    'return_in_progress',
    'returned',
    'inspection',
    'completed',
  ];
}
