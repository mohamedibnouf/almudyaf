import { getDomainActor, getRepositories } from '@/lib/domain/context';
import { DomainError } from '@/lib/domain/errors';
import {
  canAssignDeliveryTasks,
  canManageCatalog,
  canManageCustomers,
  canManageStock,
  canViewCatalog,
  canViewDeliveryOps,
  canViewInventory,
  canViewReports,
  isDeliveryAgent,
  requireOps,
} from '@/lib/domain/authz';
import { canTransitionStatus } from '@/lib/domain/orders/status';
import { searchAdminCatalog } from '@/lib/domain/catalog';
import { listAdminBranches } from '@/lib/domain/branches';
import { nextAgentTaskStatuses } from '@/lib/domain/delivery';
import { resolveDeliveryProofUrls } from '@/lib/services/storage.service';
import type { CatalogFilters, DeliverySearchFilters, OrderSearchFilters } from '@/lib/domain/ports';
import type { DeliveryTaskStatus, OrderStatus } from '@/types/database';

export function dateRange(preset?: string, from?: string, to?: string) {
  const now = new Date();
  const iso = (date: Date) => date.toISOString().slice(0, 10);
  if (preset === 'today') return { from: iso(now), to: iso(now) };
  if (preset === 'week') {
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    return { from: iso(start), to: iso(now) };
  }
  if (preset === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: iso(start), to: iso(now) };
  }
  if (preset === '30d') {
    const start = new Date(now);
    start.setDate(now.getDate() - 29);
    return { from: iso(start), to: iso(now) };
  }
  return { from: from || undefined, to: to || undefined };
}

export async function requireOpsContext() {
  const actor = await getDomainActor();
  requireOps(actor);
  return { actor, repos: getRepositories() };
}

export async function getOpsDashboard(preset?: string, from?: string, to?: string) {
  const { repos } = await requireOpsContext();
  const range = dateRange(preset, from, to);
  const [summary, catalog, unassigned, reservations] = await Promise.all([
    repos.orders.summarize(range.from, range.to),
    repos.catalog.searchProducts({ includeInactive: true, page: 1, pageSize: 50 }),
    repos.delivery.search({ status: 'unassigned', page: 1, pageSize: 1 }),
    repos.inventory.listReservations(),
  ]);
  const lowStockItems = catalog.items.filter(
    (product) =>
      product.offering_type === 'sale' &&
      product.stock_quantity - product.damaged_quantity - product.maintenance_quantity <= 8
  );
  const activeReservations = reservations.filter((item) => item.status === 'reserved' || item.status === 'active');
  return {
    range,
    summary,
    lowStock: lowStockItems.length,
    unassignedTasks: unassigned.total,
    activeReservations: activeReservations.length,
  };
}

export async function searchOpsOrders(filters: OrderSearchFilters) {
  await requireOpsContext();
  return getRepositories().orders.search({
    ...filters,
    page: filters.page ?? 1,
    pageSize: Math.min(filters.pageSize ?? 20, 50),
  });
}

const ALL_STATUSES = [
  'new',
  'confirmed',
  'preparing',
  'ready_for_fulfillment',
  'out_for_delivery',
  'ready_for_pickup',
  'delivered',
  'picked_up',
  'active_rental',
  'return_due',
  'return_in_progress',
  'returned',
  'inspection',
  'completed',
  'cancelled',
] as OrderStatus[];

export async function getOpsOrder(id: string) {
  const { repos } = await requireOpsContext();
  const order = await repos.orders.getById(id);
  if (!order) throw new DomainError('notFound');
  const [history, tasks, address, branch, returns, agents] = await Promise.all([
    repos.orders.getHistory(id),
    repos.delivery.listByOrder(id),
    order.delivery_address_id ? repos.addresses.getById(order.delivery_address_id) : Promise.resolve(null),
    order.branch_id ? repos.branches.getById(order.branch_id) : Promise.resolve(null),
    repos.returns.listByOrder(id),
    repos.profiles.listByRole('delivery_agent'),
  ]);
  const nextStatuses = ALL_STATUSES.filter((status) => canTransitionStatus(order.order_type, order.status, status));
  return { order, history, tasks, address, branch, returns, nextStatuses, agents };
}

export async function searchOpsProducts(filters: CatalogFilters) {
  const { actor, repos } = await requireOpsContext();
  if (!canViewCatalog(actor)) throw new DomainError('forbidden');
  return searchAdminCatalog(repos, actor, filters);
}

export async function getOpsProductForm(id?: string) {
  const { actor, repos } = await requireOpsContext();
  if (!canViewCatalog(actor)) throw new DomainError('forbidden');
  const [categories, events, product] = await Promise.all([
    repos.catalog.listProductCategories(true),
    repos.catalog.listEventCategories(true),
    id ? repos.catalog.getProductById(id) : Promise.resolve(null),
  ]);
  if (id && !product) throw new DomainError('notFound');
  return {
    product,
    categories,
    events,
    canEditCatalog: canManageCatalog(actor),
    canEditStock: canManageStock(actor),
  };
}

export async function getOpsCategories() {
  const { actor, repos } = await requireOpsContext();
  if (!canManageCatalog(actor)) throw new DomainError('forbidden');
  const [productCategories, eventCategories] = await Promise.all([
    repos.catalog.listProductCategories(true),
    repos.catalog.listEventCategories(true),
  ]);
  return { productCategories, eventCategories };
}

export async function getOpsInventory(page = 1, query?: string, offeringType?: 'sale' | 'rental') {
  const { actor, repos } = await requireOpsContext();
  if (!canViewInventory(actor)) throw new DomainError('forbidden');
  const products = await repos.catalog.searchProducts({
    includeInactive: true,
    query,
    offeringType,
    page,
    pageSize: 30,
  });
  const snapshots = await Promise.all(
    products.items.map(async (product) => ({
      product,
      snapshot: await repos.inventory.getSnapshot(product),
    }))
  );
  return { ...products, snapshots };
}

export async function getOpsRentals(filters: OrderSearchFilters) {
  return searchOpsOrders({ ...filters, orderType: 'rental' });
}

export async function getOpsReturns(page = 1) {
  const { repos } = await requireOpsContext();
  return repos.returns.listAll(page, 20);
}

export async function getOpsDelivery(filters: DeliverySearchFilters) {
  const { actor, repos } = await requireOpsContext();
  if (!canViewDeliveryOps(actor)) throw new DomainError('forbidden');
  const result = await repos.delivery.search({
    ...filters,
    page: filters.page ?? 1,
    pageSize: Math.min(filters.pageSize ?? 20, 50),
  });
  const orders = await repos.orders.getByIds(result.items.map((task) => task.order_id));
  const agents = await repos.profiles.listByRole('delivery_agent');
  return { ...result, orders, agents, canAssign: canAssignDeliveryTasks(actor) };
}

export async function getOpsAgents() {
  const { actor, repos } = await requireOpsContext();
  if (!canAssignDeliveryTasks(actor)) throw new DomainError('forbidden');
  const agents = await repos.profiles.listByRole('delivery_agent');
  const tasks = await repos.delivery.search({ page: 1, pageSize: 50 });
  return agents.map((agent) => {
    const mine = tasks.items.filter((task) => task.agent_id === agent.id);
    return {
      agent,
      current: mine.filter((task) => !task.completed_at).length,
      completed: mine.filter((task) => task.status === 'delivered' || task.status === 'return_delivered_to_branch').length,
      failed: mine.filter((task) => task.status === 'failed').length,
    };
  });
}

export async function getOpsCustomers(query?: string, page = 1) {
  const { actor, repos } = await requireOpsContext();
  if (!canManageCustomers(actor)) throw new DomainError('forbidden');
  return repos.profiles.searchCustomers(query, page, 20);
}

export async function getOpsCustomer(id: string) {
  const { actor, repos } = await requireOpsContext();
  if (!canManageCustomers(actor)) throw new DomainError('forbidden');
  const profile = await repos.profiles.getById(id);
  if (!profile) throw new DomainError('notFound');
  const [orders, addresses] = await Promise.all([
    repos.orders.listByCustomer(id, 1, 20),
    repos.addresses.listByCustomer(id),
  ]);
  return { profile, orders, addresses };
}

export async function getOpsReports(preset?: string, from?: string, to?: string) {
  const { actor, repos } = await requireOpsContext();
  if (!canViewReports(actor)) throw new DomainError('forbidden');
  const range = dateRange(preset, from, to);
  const [summary, topSale, topRental, branches] = await Promise.all([
    repos.orders.summarize(range.from, range.to),
    repos.orders.topProducts('sale', range.from, range.to, 8),
    repos.orders.topProducts('rental', range.from, range.to, 8),
    listAdminBranches(repos, actor),
  ]);
  return { range, summary, topSale, topRental, branches };
}

export async function getOpsBranches() {
  const { actor, repos } = await requireOpsContext();
  return listAdminBranches(repos, actor);
}

export async function getOpsPickupSlots(branchId?: string) {
  const { repos } = await requireOpsContext();
  const [slots, branches] = await Promise.all([
    repos.branches.listAllPickupSlots(branchId),
    repos.branches.listAll(),
  ]);
  const usage = await Promise.all(
    slots.map(async (slot) => ({ slot, usage: await repos.branches.countSlotUsage(slot.id) }))
  );
  return { usage, branches };
}

export async function getAgentDashboard() {
  const actor = await getDomainActor();
  const profile = actor.profile;
  if (!profile || !isDeliveryAgent(profile)) throw new DomainError('forbidden');
  const repos = getRepositories();
  const tasks = await repos.delivery.listByAgent(profile.id);
  const orders = await repos.orders.getByIds(tasks.map((task) => task.order_id));
  return { tasks, orders, profile };
}

export async function getAgentTask(id: string) {
  const actor = await getDomainActor();
  const profile = actor.profile;
  if (!profile || !isDeliveryAgent(profile)) throw new DomainError('forbidden');
  const repos = getRepositories();
  const task = await repos.delivery.getTaskById(id);
  if (!task || task.agent_id !== profile.id) throw new DomainError('forbidden');
  const order = await repos.orders.getById(task.order_id);
  const [history, address, proofUrls] = await Promise.all([
    repos.delivery.getTaskHistory(id),
    order?.delivery_address_id ? repos.addresses.getById(order.delivery_address_id) : Promise.resolve(null),
    resolveDeliveryProofUrls(task.proof_urls),
  ]);
  return {
    task,
    order,
    history,
    address,
    proofUrls,
    nextStatuses: nextAgentTaskStatuses(task.status as DeliveryTaskStatus),
    profile,
  };
}
