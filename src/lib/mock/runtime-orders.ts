import type { Order } from '@/types/database';

const runtimeOrders: Order[] = [];

export function addRuntimeOrder(order: Order) {
  runtimeOrders.unshift(order);
}

export function getRuntimeOrders(): Order[] {
  return runtimeOrders;
}
