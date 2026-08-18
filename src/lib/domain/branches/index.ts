import type { DomainActor } from '@/lib/domain/authz';
import { canManageBranches, requireOps } from '@/lib/domain/authz';
import { DomainError } from '@/lib/domain/errors';
import type { Repositories } from '@/lib/domain/ports';
import type { Branch, PickupSlot } from '@/types/database';

export async function listBranches(repos: Repositories) {
  return repos.branches.listActive();
}

export async function getBranch(repos: Repositories, branchId: string) {
  const branch = await repos.branches.getById(branchId);
  if (!branch) throw new DomainError('notFound');
  return branch;
}

export async function listPickupSlots(repos: Repositories, branchId: string) {
  const branch = await repos.branches.getById(branchId);
  if (!branch) throw new DomainError('notFound');
  return repos.branches.listPickupSlots(branchId);
}

export async function listAdminBranches(repos: Repositories, actor: DomainActor) {
  requireOps(actor);
  return repos.branches.listAll();
}

export async function saveBranch(repos: Repositories, actor: DomainActor, branch: Branch) {
  if (!canManageBranches(actor)) throw new DomainError('forbidden');
  const existing = await repos.branches.getById(branch.id);
  return existing ? repos.branches.update(branch.id, branch) : repos.branches.create(branch);
}

export async function savePickupSlot(repos: Repositories, actor: DomainActor, slot: PickupSlot) {
  if (!canManageBranches(actor)) throw new DomainError('forbidden');
  const branch = await repos.branches.getById(slot.branch_id);
  if (!branch) throw new DomainError('notFound');
  const existing = await repos.branches.getPickupSlot(slot.id);
  return existing ? repos.branches.updatePickupSlot(slot.id, slot) : repos.branches.createPickupSlot(slot);
}
