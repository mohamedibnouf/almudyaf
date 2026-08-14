import type { OrderStatus, OrderType } from '@/types/database';

export const PURCHASE_FLOW: OrderStatus[] = [
  'new',
  'under_review',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'completed',
];

export const RENTAL_FLOW: OrderStatus[] = [
  'new',
  'under_review',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'on_rent',
  'awaiting_return',
  'returned',
  'completed',
];

export function statusFlow(orderType: OrderType): OrderStatus[] {
  return orderType === 'purchase' ? PURCHASE_FLOW : RENTAL_FLOW;
}

export function allowedNextStatuses(orderType: OrderType, current: OrderStatus): OrderStatus[] {
  if (current === 'cancelled' || current === 'completed') return [];
  const flow = statusFlow(orderType);
  const index = flow.indexOf(current);
  const next = index >= 0 && index < flow.length - 1 ? [flow[index + 1]] : [];
  return [...next, 'cancelled'];
}
