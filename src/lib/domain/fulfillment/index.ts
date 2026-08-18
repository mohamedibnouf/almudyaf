import type { DomainActor } from '@/lib/domain/authz';
import { requireStaffOps } from '@/lib/domain/authz';
import { DomainError } from '@/lib/domain/errors';
import { updateOrderStatus } from '@/lib/domain/orders';
import type { Repositories } from '@/lib/domain/ports';
import type { FulfillmentMethod } from '@/types/database';

export async function markOrderReady(
  repos: Repositories,
  actor: DomainActor,
  orderId: string
) {
  const order = await repos.orders.getById(orderId);
  if (!order) throw new DomainError('notFound');
  return updateOrderStatus(repos, actor, orderId, 'ready_for_fulfillment');
}

export async function completePickup(
  repos: Repositories,
  actor: DomainActor,
  orderId: string
) {
  requireStaffOps(actor);
  const order = await repos.orders.getById(orderId);
  if (!order) throw new DomainError('notFound');
  if (order.fulfillment_method !== 'pickup') throw new DomainError('validation');
  return updateOrderStatus(repos, actor, orderId, 'picked_up');
}

export function requiredFulfillmentField(method: FulfillmentMethod): 'branchId' | 'deliveryAddressId' {
  return method === 'pickup' ? 'branchId' : 'deliveryAddressId';
}
