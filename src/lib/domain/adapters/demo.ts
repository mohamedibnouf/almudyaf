import type {
  DeliveryAddress,
  DeliveryTask,
  DeliveryTaskStatusHistory,
  EventCategory,
  InventoryReservation,
  OrderStatusHistory,
  PageResult,
  Product,
  ProductCategory,
  Profile,
  RentalReturn,
  RentalReturnItem,
} from '@/types/database';
import type {
  AddressRepository,
  BranchRepository,
  CatalogFilters,
  CatalogRepository,
  CreateOrderRecord,
  DeliveryRepository,
  InventoryRepository,
  OrderRepository,
  ProfileRepository,
  Repositories,
  ReturnsRepository,
} from '@/lib/domain/ports';
import { DomainError } from '@/lib/domain/errors';
import { computeInventorySnapshot } from '@/lib/domain/inventory/availability';
import { withExclusiveLock } from '@/lib/domain/adapters/lock';
import { getDemoStore, nextDemoOrderSequence } from '@/lib/demo/store';
import { demoEventCategories, demoProductCategories, demoAgent, demoCustomer, demoAdmin, demoStaff, demoWarehouse } from '@/lib/demo/data';

function paginate<T>(items: T[], page = 1, pageSize = 24): PageResult<T> {
  const safePage = Math.max(1, page);
  const safeSize = Math.min(Math.max(1, pageSize), 50);
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    total: items.length,
    page: safePage,
    pageSize: safeSize,
  };
}

function catalogPrice(product: Product): number {
  return product.offering_type === 'rental'
    ? product.rental_price ?? 0
    : product.purchase_price ?? 0;
}

const catalog: CatalogRepository = {
  async getProductCategories(): Promise<ProductCategory[]> {
    return demoProductCategories.filter((c) => c.is_active);
  },
  async getEventCategories(): Promise<EventCategory[]> {
    return demoEventCategories.filter((c) => c.is_active);
  },
  async getProductById(id) {
    return getDemoStore().products.find((p) => p.id === id) ?? null;
  },
  async getProductBySlug(slug) {
    return getDemoStore().products.find((p) => p.slug === slug && p.is_active) ?? null;
  },
  async searchProducts(filters: CatalogFilters) {
    let items = [...getDemoStore().products];
    const query = filters.query?.trim().toLowerCase();
    if (query) {
      items = items.filter((p) =>
        [p.name_ar, p.name_en, p.sku, p.product_categories?.name_ar, p.product_categories?.name_en]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query))
      );
    }
    if (filters.productCategory) {
      items = items.filter(
        (p) =>
          p.product_category_id === filters.productCategory ||
          p.product_categories?.slug === filters.productCategory
      );
    }
    if (filters.eventCategory) {
      items = items.filter(
        (p) =>
          p.event_category_id === filters.eventCategory ||
          p.event_categories?.slug === filters.eventCategory
      );
    }
    if (filters.offeringType) {
      items = items.filter((p) => p.offering_type === filters.offeringType);
    }
    if (!filters.includeInactive) items = items.filter((p) => p.is_active);
    if (filters.isActive === true) items = items.filter((p) => p.is_active);
    if (filters.isActive === false) items = items.filter((p) => !p.is_active);
    if (filters.featured) items = items.filter((p) => p.is_featured);
    if (filters.availability) {
      const reservations = getDemoStore().reservations;
      items = items.filter((p) => {
        const snapshot = computeInventorySnapshot(
          p,
          reservations,
          filters.rentalStartDate,
          filters.rentalEndDate
        );
        return filters.availability === 'available' ? snapshot.available > 0 : snapshot.available <= 0;
      });
    }
    switch (filters.sort) {
      case 'popular':
        items = [...items].sort(
          (a, b) => Number(b.is_popular) - Number(a.is_popular) || (b.rating || 0) - (a.rating || 0)
        );
        break;
      case 'price-asc':
        items = [...items].sort((a, b) => catalogPrice(a) - catalogPrice(b));
        break;
      case 'price-desc':
        items = [...items].sort((a, b) => catalogPrice(b) - catalogPrice(a));
        break;
      default:
        items = [...items].sort(
          (a, b) => Number(b.is_new) - Number(a.is_new) || b.created_at.localeCompare(a.created_at)
        );
    }
    return paginate(items, filters.page, filters.pageSize);
  },
  async getRelatedProducts(product, limit = 4) {
    return getDemoStore()
      .products.filter(
        (p) =>
          p.id !== product.id &&
          p.is_active &&
          p.offering_type === product.offering_type &&
          p.product_category_id === product.product_category_id
      )
      .slice(0, limit);
  },
  async getFeaturedProducts(offeringType) {
    return getDemoStore()
      .products.filter(
        (p) => p.is_active && p.is_featured && (!offeringType || p.offering_type === offeringType)
      )
      .slice(0, 8);
  },
  async listProductCategories(includeInactive = false) {
    const items = includeInactive ? demoProductCategories : demoProductCategories.filter((c) => c.is_active);
    return items;
  },
  async listEventCategories(includeInactive = false) {
    const items = includeInactive ? demoEventCategories : demoEventCategories.filter((c) => c.is_active);
    return items;
  },
  async createProduct(product) {
    getDemoStore().products.unshift(product);
    return product;
  },
  async updateProduct(id, patch) {
    const product = getDemoStore().products.find((p) => p.id === id);
    if (!product) throw new DomainError('notFound');
    Object.assign(product, patch, { updated_at: new Date().toISOString() });
    return product;
  },
  async createProductCategory(category) {
    demoProductCategories.push(category);
    return category;
  },
  async updateProductCategory(id, patch) {
    const category = demoProductCategories.find((c) => c.id === id);
    if (!category) throw new DomainError('notFound');
    Object.assign(category, patch);
    return category;
  },
};

const inventory: InventoryRepository = {
  async listReservations(productId) {
    return getDemoStore().reservations.filter((r) => !productId || r.product_id === productId);
  },
  async getSnapshot(product, startDate, endDate) {
    return computeInventorySnapshot(product, getDemoStore().reservations, startDate, endDate);
  },
  async reserveRental(input) {
    return withExclusiveLock(`product:${input.productId}`, () => {
      const store = getDemoStore();
      const product = store.products.find((p) => p.id === input.productId);
      if (!product || product.offering_type !== 'rental') {
        throw new DomainError('productNotRental');
      }
      const snapshot = computeInventorySnapshot(
        product,
        store.reservations,
        input.startDate,
        input.endDate
      );
      if (input.quantity > snapshot.available) {
        throw new DomainError('insufficientInventory');
      }
      const reservation: InventoryReservation = {
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        product_id: input.productId,
        order_id: input.orderId,
        quantity: input.quantity,
        start_date: input.startDate,
        end_date: input.endDate,
        status: 'reserved',
        created_at: new Date().toISOString(),
      };
      store.reservations.push(reservation);
      return reservation;
    });
  },
  async releaseByOrder(orderId) {
    const store = getDemoStore();
    let count = 0;
    store.reservations.forEach((reservation) => {
      if (reservation.order_id === orderId && (reservation.status === 'reserved' || reservation.status === 'active')) {
        reservation.status = 'released';
        count += 1;
      }
    });
    return count;
  },
  async setReservationStatus(orderId, status) {
    getDemoStore()
      .reservations.filter((r) => r.order_id === orderId)
      .forEach((r) => {
        if (r.status !== 'released') r.status = status;
      });
  },
  async decrementSaleStock(productId, quantity) {
    return withExclusiveLock(`product:${productId}`, () => {
      const store = getDemoStore();
      const product = store.products.find((p) => p.id === productId);
      if (!product || product.offering_type !== 'sale') {
        throw new DomainError('productNotSale');
      }
      const available = Math.max(0, product.stock_quantity - product.damaged_quantity - product.maintenance_quantity);
      if (quantity > available) throw new DomainError('insufficientInventory');
      product.stock_quantity -= quantity;
      return product.stock_quantity;
    });
  },
  async incrementSaleStock(productId, quantity) {
    return withExclusiveLock(`product:${productId}`, () => {
      const product = getDemoStore().products.find((p) => p.id === productId);
      if (!product || product.offering_type !== 'sale') {
        throw new DomainError('productNotSale');
      }
      product.stock_quantity += quantity;
      return product.stock_quantity;
    });
  },
  async restoreSaleStockByOrder(orderId) {
    const store = getDemoStore();
    const order = store.orders.find((o) => o.id === orderId);
    if (!order || order.order_type !== 'sale') return 0;
    let count = 0;
    for (const item of order.items || []) {
      const product = store.products.find((p) => p.id === item.product_id);
      if (!product || product.offering_type !== 'sale') continue;
      product.stock_quantity += item.quantity;
      count += 1;
    }
    return count;
  },
};

const orders: OrderRepository = {
  async getById(id) {
    return getDemoStore().orders.find((o) => o.id === id) ?? null;
  },
  async getByIds(ids) {
    const set = new Set(ids);
    return getDemoStore().orders.filter((o) => set.has(o.id));
  },
  async getByNumber(orderNumber) {
    return (
      getDemoStore().orders.find(
        (o) => o.order_number.toLowerCase() === orderNumber.trim().toLowerCase()
      ) ?? null
    );
  },
  async getByClientRequestId(clientRequestId) {
    return getDemoStore().orders.find((o) => o.client_request_id === clientRequestId) ?? null;
  },
  async listByCustomer(customerId, page = 1, pageSize = 20) {
    const items = getDemoStore()
      .orders.filter((o) => o.customer_id === customerId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return paginate(items, page, pageSize);
  },
  async listAll(page = 1, pageSize = 20) {
    const items = [...getDemoStore().orders].sort((a, b) => b.created_at.localeCompare(a.created_at));
    return paginate(items, page, pageSize);
  },
  async search(filters) {
    let items = [...getDemoStore().orders];
    if (filters.orderType) items = items.filter((o) => o.order_type === filters.orderType);
    if (filters.status) items = items.filter((o) => o.status === filters.status);
    if (filters.fulfillmentMethod) items = items.filter((o) => o.fulfillment_method === filters.fulfillmentMethod);
    if (filters.branchId) items = items.filter((o) => o.branch_id === filters.branchId);
    if (filters.from) items = items.filter((o) => o.created_at >= filters.from!);
    if (filters.to) items = items.filter((o) => o.created_at <= `${filters.to}T23:59:59.999Z`);
    if (filters.query) {
      const q = filters.query.trim().toLowerCase();
      items = items.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          o.customer_phone.includes(q)
      );
    }
    items.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return paginate(items, filters.page, filters.pageSize ?? 20);
  },
  async summarize(from, to) {
    let items = getDemoStore().orders;
    if (from) items = items.filter((o) => o.created_at >= from);
    if (to) items = items.filter((o) => o.created_at <= `${to}T23:59:59.999Z`);
    const byStatus: Record<string, number> = {};
    for (const order of items) byStatus[order.status] = (byStatus[order.status] ?? 0) + 1;
    const active = items.filter((o) => o.status !== 'cancelled');
    return {
      totalOrders: items.length,
      saleOrders: items.filter((o) => o.order_type === 'sale').length,
      rentalOrders: items.filter((o) => o.order_type === 'rental').length,
      byStatus,
      deliveryOrders: items.filter((o) => o.fulfillment_method === 'delivery').length,
      pickupOrders: items.filter((o) => o.fulfillment_method === 'pickup').length,
      completed: items.filter((o) => o.status === 'completed').length,
      cancelled: items.filter((o) => o.status === 'cancelled').length,
      preparing: items.filter((o) => o.status === 'preparing').length,
      ready: items.filter((o) => o.status === 'ready_for_fulfillment' || o.status === 'ready_for_pickup').length,
      newOrders: items.filter((o) => o.status === 'new').length,
      revenue: active.reduce((s, o) => s + o.total, 0),
      saleRevenue: active.reduce((s, o) => s + o.sale_subtotal, 0),
      rentalRevenue: active.reduce((s, o) => s + o.rental_subtotal, 0),
      deposit: active.reduce((s, o) => s + o.deposit, 0),
    };
  },
  async topProducts(offeringType, _from, _to, limit = 8) {
    const grouped = new Map<string, { productId: string; nameAr: string; nameEn: string; offeringType: 'sale' | 'rental'; quantity: number; revenue: number }>();
    for (const order of getDemoStore().orders) {
      if (order.status === 'cancelled') continue;
      for (const item of order.items ?? []) {
        if (offeringType && item.item_type !== offeringType) continue;
        const product = getDemoStore().products.find((p) => p.id === item.product_id);
        const current = grouped.get(item.product_id) ?? {
          productId: item.product_id,
          nameAr: product?.name_ar || item.product_id,
          nameEn: product?.name_en || item.product_id,
          offeringType: item.item_type,
          quantity: 0,
          revenue: 0,
        };
        current.quantity += item.quantity;
        current.revenue += item.subtotal;
        grouped.set(item.product_id, current);
      }
    }
    return [...grouped.values()].sort((a, b) => b.quantity - a.quantity).slice(0, limit);
  },
  async getHistory(orderId) {
    return getDemoStore()
      .history.filter((h) => h.order_id === orderId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  },
  async create(record: CreateOrderRecord) {
    const store = getDemoStore();
    if (record.order.client_request_id) {
      const existing = store.orders.find(
        (o) => o.client_request_id === record.order.client_request_id && o.status !== 'cancelled'
      );
      if (existing) return existing;
    }
    store.orders.unshift(record.order);
    store.history.push(record.history);
    return record.order;
  },
  async updateStatus(orderId, status, history: OrderStatusHistory) {
    const store = getDemoStore();
    const order = store.orders.find((o) => o.id === orderId);
    if (!order) throw new DomainError('notFound');
    order.status = status;
    order.updated_at = new Date().toISOString();
    store.history.push(history);
    return order;
  },
  async releaseClientRequestId(orderId) {
    const order = getDemoStore().orders.find((o) => o.id === orderId);
    if (order) order.client_request_id = null;
  },
  async nextOrderSequence() {
    return nextDemoOrderSequence();
  },
};

const branches: BranchRepository = {
  async listActive() {
    return getDemoStore().branches.filter((b) => b.is_active);
  },
  async listAll() {
    return [...getDemoStore().branches];
  },
  async getById(id) {
    return getDemoStore().branches.find((b) => b.id === id) ?? null;
  },
  async create(branch) {
    getDemoStore().branches.push(branch);
    return branch;
  },
  async update(id, patch) {
    const branch = getDemoStore().branches.find((b) => b.id === id);
    if (!branch) throw new DomainError('notFound');
    Object.assign(branch, patch);
    return branch;
  },
  async listPickupSlots(branchId) {
    return getDemoStore().slots.filter((s) => s.branch_id === branchId && s.is_active);
  },
  async listAllPickupSlots(branchId) {
    return getDemoStore().slots.filter((s) => !branchId || s.branch_id === branchId);
  },
  async getPickupSlot(id) {
    return getDemoStore().slots.find((s) => s.id === id) ?? null;
  },
  async createPickupSlot(slot) {
    getDemoStore().slots.push(slot);
    return slot;
  },
  async updatePickupSlot(id, patch) {
    const slot = getDemoStore().slots.find((s) => s.id === id);
    if (!slot) throw new DomainError('notFound');
    Object.assign(slot, patch);
    return slot;
  },
  async countSlotUsage(slotId) {
    return getDemoStore().orders.filter((o) => o.pickup_slot_id === slotId && o.status !== 'cancelled').length;
  },
};

const addresses: AddressRepository = {
  async listByCustomer(customerId) {
    return getDemoStore().addresses.filter((a) => a.customer_id === customerId);
  },
  async getById(id) {
    return getDemoStore().addresses.find((a) => a.id === id) ?? null;
  },
  async create(input) {
    const now = new Date().toISOString();
    const address: DeliveryAddress = {
      id: input.id || `addr-${Date.now()}`,
      customer_id: input.customer_id,
      label: input.label || null,
      city: input.city || null,
      district: input.district || null,
      street: input.street || null,
      building_number: input.building_number || null,
      additional_information: input.additional_information || null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      created_at: now,
      updated_at: now,
    };
    getDemoStore().addresses.push(address);
    return address;
  },
  async update(id, patch) {
    const address = getDemoStore().addresses.find((a) => a.id === id);
    if (!address) throw new DomainError('notFound');
    Object.assign(address, patch, { updated_at: new Date().toISOString() });
    return address;
  },
};

const delivery: DeliveryRepository = {
  async getTaskById(id) {
    return getDemoStore().tasks.find((t) => t.id === id) ?? null;
  },
  async listByAgent(agentId) {
    return getDemoStore()
      .tasks.filter((t) => t.agent_id === agentId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 200);
  },
  async listByOrder(orderId) {
    return getDemoStore().tasks.filter((t) => t.order_id === orderId);
  },
  async search(filters) {
    let items = [...getDemoStore().tasks];
    if (filters.taskType) items = items.filter((t) => t.task_type === filters.taskType);
    if (filters.agentId === 'unassigned' || filters.status === 'unassigned') items = items.filter((t) => !t.agent_id);
    else if (filters.agentId) items = items.filter((t) => t.agent_id === filters.agentId);
    if (filters.status && filters.status !== 'unassigned') items = items.filter((t) => t.status === filters.status);
    return paginate(items, filters.page, filters.pageSize ?? 20);
  },
  async create(task: DeliveryTask, history: DeliveryTaskStatusHistory) {
    const store = getDemoStore();
    store.tasks.push(task);
    store.taskHistory.push(history);
    return task;
  },
  async updateTask(taskId, patch, history) {
    const store = getDemoStore();
    const task = store.tasks.find((t) => t.id === taskId);
    if (!task) throw new DomainError('notFound');
    Object.assign(task, patch);
    store.taskHistory.push(history);
    return task;
  },
  async getTaskHistory(taskId) {
    return getDemoStore().taskHistory.filter((h) => h.task_id === taskId);
  },
};

const returnsRepo: ReturnsRepository = {
  async listByOrder(orderId) {
    return getDemoStore().returns.filter((r) => r.order_id === orderId);
  },
  async listAll(page = 1, pageSize = 20) {
    return paginate([...getDemoStore().returns], page, pageSize);
  },
  async create(record: RentalReturn, items: RentalReturnItem[]) {
    const created = { ...record, items };
    getDemoStore().returns.push(created);
    return created;
  },
  async process(returnId, patch) {
    const record = getDemoStore().returns.find((r) => r.id === returnId);
    if (!record) throw new DomainError('notFound');
    Object.assign(record, patch);
    return record;
  },
};

const DEMO_PROFILES: Profile[] = [demoCustomer, demoAdmin, demoAgent, demoStaff, demoWarehouse];

const profiles: ProfileRepository = {
  async getById(id) {
    return DEMO_PROFILES.find((p) => p.id === id) ?? null;
  },
  async listByRole(role) {
    return DEMO_PROFILES.filter((p) => p.role === role);
  },
  async searchCustomers(query, page = 1, pageSize = 20) {
    let items = DEMO_PROFILES.filter((p) => p.role === 'customer' || p.role === 'user');
    if (query?.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter(
        (p) => p.full_name.toLowerCase().includes(q) || (p.phone || '').includes(q) || (p.email || '').toLowerCase().includes(q)
      );
    }
    return paginate(items, page, pageSize);
  },
  async update(id, patch) {
    const profile = DEMO_PROFILES.find((p) => p.id === id);
    if (!profile) throw new DomainError('notFound');
    Object.assign(profile, patch);
    return profile;
  },
};

export const demoRepositories: Repositories = {
  catalog,
  inventory,
  orders,
  branches,
  addresses,
  delivery,
  returns: returnsRepo,
  profiles,
};
