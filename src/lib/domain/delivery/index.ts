import type { DomainActor } from '@/lib/domain/authz';
import { actorRole, canAssignDeliveryTasks, isDeliveryAgent, requireActor } from '@/lib/domain/authz';
import { DomainError } from '@/lib/domain/errors';
import type { AssignDeliveryAgentInput, Repositories, UpdateDeliveryTaskInput } from '@/lib/domain/ports';
import type { DeliveryTask, DeliveryTaskStatus, DeliveryTaskStatusHistory } from '@/types/database';

const AGENT_ALLOWED: Record<string, DeliveryTaskStatus[]> = {
  assigned: ['accepted', 'failed'],
  accepted: ['picked_up', 'failed'],
  picked_up: ['on_the_way', 'failed'],
  on_the_way: ['arrived', 'failed'],
  arrived: ['delivered', 'failed'],
  return_assigned: ['return_accepted', 'failed'],
  return_accepted: ['return_on_the_way', 'failed'],
  return_on_the_way: ['return_collected', 'failed'],
  return_collected: ['return_delivered_to_branch', 'failed'],
};

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function assignDeliveryAgent(
  repos: Repositories,
  actor: DomainActor,
  input: AssignDeliveryAgentInput
): Promise<DeliveryTask> {
  if (!canAssignDeliveryTasks(actor)) throw new DomainError('forbidden');

  const order = await repos.orders.getById(input.orderId);
  if (!order) throw new DomainError('notFound');

  const agent = await repos.profiles.getById(input.agentId);
  if (!agent || agent.role !== 'delivery_agent') throw new DomainError('invalidRole');

  if (input.taskType === 'delivery' && order.fulfillment_method !== 'delivery') {
    throw new DomainError('validation');
  }
  if (input.taskType === 'rental_return' && order.order_type !== 'rental') {
    throw new DomainError('validation');
  }

  const now = new Date().toISOString();
  const initialStatus: DeliveryTask['status'] =
    input.taskType === 'rental_return' ? 'return_assigned' : 'assigned';

  const task: DeliveryTask = {
    id: newId('task'),
    order_id: order.id,
    agent_id: input.agentId,
    task_type: input.taskType,
    status: initialStatus,
    scheduled_at: input.scheduledAt || null,
    assigned_at: now,
    accepted_at: null,
    completed_at: null,
    notes: input.notes || null,
    proof_urls: [],
    proof_notes: null,
    created_at: now,
    updated_at: now,
  };

  const history: DeliveryTaskStatusHistory = {
    id: newId('th'),
    task_id: task.id,
    status: initialStatus,
    changed_by: actor.profile?.id || null,
    actor_role: actorRole(actor),
    note: 'task assigned',
    created_at: now,
  };

  return repos.delivery.create(task, history);
}

export async function updateDeliveryTaskStatus(
  repos: Repositories,
  actor: DomainActor,
  input: UpdateDeliveryTaskInput
): Promise<DeliveryTask> {
  const profile = requireActor(actor);
  const task = await repos.delivery.getTaskById(input.taskId);
  if (!task) throw new DomainError('notFound');

  if (isDeliveryAgent(profile)) {
    if (task.agent_id !== profile.id) throw new DomainError('forbidden');
    const allowed = AGENT_ALLOWED[task.status] ?? [];
    if (!allowed.includes(input.status)) throw new DomainError('invalidStatus');
  } else if (!canAssignDeliveryTasks(actor)) {
    throw new DomainError('forbidden');
  }

  const now = new Date().toISOString();
  const patch: Partial<DeliveryTask> = {
    status: input.status,
    updated_at: now,
  };
  if (input.status === 'accepted' || input.status === 'return_accepted') {
    patch.accepted_at = now;
  }
  if (
    input.status === 'delivered' ||
    input.status === 'return_delivered_to_branch' ||
    input.status === 'failed'
  ) {
    patch.completed_at = now;
  }

  const history: DeliveryTaskStatusHistory = {
    id: newId('th'),
    task_id: task.id,
    status: input.status,
    changed_by: profile.id,
    actor_role: actorRole(actor),
    note: input.note || null,
    created_at: now,
  };

  return repos.delivery.updateTask(task.id, patch, history);
}

export async function listAgentTasks(repos: Repositories, actor: DomainActor, agentId?: string) {
  const profile = requireActor(actor);
  if (isDeliveryAgent(profile)) {
    return repos.delivery.listByAgent(profile.id);
  }
  if (!canAssignDeliveryTasks(actor)) throw new DomainError('forbidden');
  if (agentId) return repos.delivery.listByAgent(agentId);
  const result = await repos.delivery.search({ page: 1, pageSize: 50 });
  return result.items;
}

export async function reassignDeliveryTask(
  repos: Repositories,
  actor: DomainActor,
  input: { taskId: string; agentId: string; note?: string }
) {
  if (!canAssignDeliveryTasks(actor)) throw new DomainError('forbidden');
  const task = await repos.delivery.getTaskById(input.taskId);
  if (!task) throw new DomainError('notFound');
  const agent = await repos.profiles.getById(input.agentId);
  if (!agent || agent.role !== 'delivery_agent') throw new DomainError('invalidRole');
  const now = new Date().toISOString();
  return repos.delivery.updateTask(
    task.id,
    { agent_id: input.agentId, assigned_at: now, updated_at: now },
    {
      id: newId('th'),
      task_id: task.id,
      status: task.status,
      changed_by: actor.profile?.id || null,
      actor_role: actorRole(actor),
      note: input.note || 'task reassigned',
      created_at: now,
    }
  );
}

export function nextAgentTaskStatuses(status: DeliveryTaskStatus): DeliveryTaskStatus[] {
  return AGENT_ALLOWED[status] ?? [];
}

export async function attachDeliveryProof(
  repos: Repositories,
  actor: DomainActor,
  input: { taskId: string; urls: string[]; notes?: string }
) {
  const profile = requireActor(actor);
  const task = await repos.delivery.getTaskById(input.taskId);
  if (!task) throw new DomainError('notFound');
  if (isDeliveryAgent(profile) && task.agent_id !== profile.id) throw new DomainError('forbidden');
  if (!isDeliveryAgent(profile) && !canAssignDeliveryTasks(actor)) throw new DomainError('forbidden');
  const now = new Date().toISOString();
  return repos.delivery.updateTask(
    task.id,
    {
      proof_urls: [...(task.proof_urls || []), ...input.urls],
      proof_notes: input.notes ?? task.proof_notes,
      updated_at: now,
    },
    {
      id: newId('th'),
      task_id: task.id,
      status: task.status,
      changed_by: profile.id,
      actor_role: actorRole(actor),
      note: 'delivery proof attached',
      created_at: now,
    }
  );
}
