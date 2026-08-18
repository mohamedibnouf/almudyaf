import type { ActorRole, Profile, UserRole } from '@/types/database';
import { OPS_ROLES, PRIVILEGED_ROLES, STAFF_OPS_ROLES, WAREHOUSE_ROLES } from '@/types/database';
import { DomainError } from '@/lib/domain/errors';

export interface DomainActor {
  profile: Profile | null;
}

export const VALID_ASSIGNABLE_ROLES: UserRole[] = [
  'customer',
  'admin',
  'staff',
  'warehouse',
  'delivery_agent',
  'manager',
];

export function normalizeRole(role: string | null | undefined): UserRole | null {
  if (!role) return null;
  if (role === 'user') return 'customer';
  if (role === 'super_admin') return 'admin';
  if ((VALID_ASSIGNABLE_ROLES as string[]).includes(role)) return role as UserRole;
  return null;
}

export function isValidAssignableRole(role: string): role is UserRole {
  return (VALID_ASSIGNABLE_ROLES as string[]).includes(role);
}

export function actorRole(actor: DomainActor): ActorRole {
  return actor.profile?.role ?? 'system';
}

export function hasRole(profile: Profile | null, roles: UserRole[]): boolean {
  if (!profile || profile.status !== 'active') return false;
  const resolved = normalizeRole(profile.role) ?? profile.role;
  return roles.includes(resolved) || roles.includes(profile.role);
}

export function isPrivileged(profile: Profile | null): boolean {
  return hasRole(profile, PRIVILEGED_ROLES);
}

export function isStaffOps(profile: Profile | null): boolean {
  return hasRole(profile, STAFF_OPS_ROLES);
}

export function isWarehouse(profile: Profile | null): boolean {
  return hasRole(profile, WAREHOUSE_ROLES);
}

export function isDeliveryAgent(profile: Profile | null): boolean {
  return hasRole(profile, ['delivery_agent']);
}

export function isCustomer(profile: Profile | null): boolean {
  return hasRole(profile, ['customer', 'user']);
}

export function requireActor(actor: DomainActor): Profile {
  if (!actor.profile) throw new DomainError('unauthorized');
  if (actor.profile.status !== 'active') throw new DomainError('unauthorized');
  return actor.profile;
}

export function requirePrivileged(actor: DomainActor): Profile {
  const profile = requireActor(actor);
  if (!isPrivileged(profile)) throw new DomainError('forbidden');
  return profile;
}

export function requireStaffOps(actor: DomainActor): Profile {
  const profile = requireActor(actor);
  if (!isStaffOps(profile)) throw new DomainError('forbidden');
  return profile;
}

export function canManageOrders(actor: DomainActor): boolean {
  return isStaffOps(actor.profile);
}

export function canAssignDeliveryTasks(actor: DomainActor): boolean {
  return isPrivileged(actor.profile);
}

export function canAccessCustomerOrder(actor: DomainActor, customerId: string | null): boolean {
  if (isStaffOps(actor.profile)) return true;
  if (!actor.profile || !customerId) return false;
  return actor.profile.id === customerId;
}

export function isOps(profile: Profile | null): boolean {
  return hasRole(profile, OPS_ROLES);
}

export function requireOps(actor: DomainActor): Profile {
  const profile = requireActor(actor);
  if (!isOps(profile)) throw new DomainError('forbidden');
  return profile;
}

export function canManageCatalog(actor: DomainActor): boolean {
  return isPrivileged(actor.profile);
}

export function canManageStock(actor: DomainActor): boolean {
  return isWarehouse(actor.profile) || isPrivileged(actor.profile);
}

export function canManageBranches(actor: DomainActor): boolean {
  return isPrivileged(actor.profile);
}

export function canViewReports(actor: DomainActor): boolean {
  return isPrivileged(actor.profile);
}

export function canAccessAgentArea(actor: DomainActor): boolean {
  return isDeliveryAgent(actor.profile);
}

export function canAccessAdminArea(actor: DomainActor): boolean {
  return isOps(actor.profile);
}

export function canManageCustomers(actor: DomainActor): boolean {
  return isPrivileged(actor.profile) || hasRole(actor.profile, ['staff']);
}

export function canViewInventory(actor: DomainActor): boolean {
  return canManageStock(actor);
}

export function canViewCatalog(actor: DomainActor): boolean {
  return canManageCatalog(actor) || canManageStock(actor);
}

export function canViewDeliveryOps(actor: DomainActor): boolean {
  return isPrivileged(actor.profile) || hasRole(actor.profile, ['staff']);
}
