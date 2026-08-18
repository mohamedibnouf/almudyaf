import type { DomainActor } from '@/lib/domain/authz';
import { requireStaffOps } from '@/lib/domain/authz';
import { DomainError } from '@/lib/domain/errors';
import { updateOrderStatus } from '@/lib/domain/orders';
import type { CreateRentalReturnInput, Repositories } from '@/lib/domain/ports';
import type { RentalReturn, RentalReturnItem } from '@/types/database';

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function createRentalReturn(
  repos: Repositories,
  actor: DomainActor,
  input: CreateRentalReturnInput
): Promise<RentalReturn> {
  requireStaffOps(actor);
  const order = await repos.orders.getById(input.orderId);
  if (!order) throw new DomainError('notFound');
  if (order.order_type !== 'rental') throw new DomainError('validation');

  const now = new Date().toISOString();
  const record: RentalReturn = {
    id: newId('ret'),
    order_id: order.id,
    returned_at: null,
    condition: input.condition || 'normal',
    notes: input.notes || null,
    late_days: 0,
    late_fee: 0,
    status: 'pending',
    processed_by: null,
    created_at: now,
  };

  const items: RentalReturnItem[] = input.items.map((item) => ({
    id: newId('ri'),
    return_id: record.id,
    product_id: item.productId,
    expected_quantity: item.expectedQuantity,
    returned_quantity: item.returnedQuantity,
    damaged_quantity: item.damagedQuantity ?? 0,
    missing_quantity: item.missingQuantity ?? 0,
    notes: item.notes || null,
  }));

  const created = await repos.returns.create(record, items);
  await updateOrderStatus(repos, actor, order.id, 'return_in_progress', 'return created');
  return created;
}

export async function processReturn(
  repos: Repositories,
  actor: DomainActor,
  returnId: string,
  orderId: string
): Promise<RentalReturn> {
  const profile = requireStaffOps(actor);
  const processed = await repos.returns.process(returnId, {
    status: 'processed',
    returned_at: new Date().toISOString(),
    processed_by: profile.id,
  });
  await updateOrderStatus(repos, actor, orderId, 'returned', 'return processed');
  return processed;
}
