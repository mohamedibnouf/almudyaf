import { getRepositories } from '@/lib/domain/context';
import { listBranches, listPickupSlots } from '@/lib/domain/branches';

export async function getActiveBranches() {
  return listBranches(getRepositories());
}

export async function getBranchPickupSlots(branchId: string) {
  return listPickupSlots(getRepositories(), branchId);
}
