import 'server-only';
import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';
import { DomainError } from '@/lib/domain/errors';
import { computeInventorySnapshot } from '@/lib/domain/inventory/availability';
import type {
  AddressRepository,
  BranchRepository,
  CatalogFilters,
  CatalogRepository,
  DeliveryRepository,
  DeliverySearchFilters,
  InventoryRepository,
  OrderAggregate,
  OrderRepository,
  ProfileRepository,
  Repositories,
  ReturnsRepository,
  TopProductRow,
} from '@/lib/domain/ports';
import type {
  Branch,
  DeliveryAddress,
  DeliveryTask,
  InventoryReservation,
  OfferingType,
  Order,
  OrderItem,
  OrderStatus,
  OrderStatusHistory,
  PageResult,
  PickupSlot,
  Product,
  Profile,
  RentalReturn,
} from '@/types/database';

function requireAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new DomainError('unauthorized', 'SUPABASE_SERVICE_ROLE_KEY is not configured on the server');
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mapProduct(row: Product): Product {
  return {
    ...row,
    offering_type: row.offering_type,
    rental_enabled: row.offering_type === 'rental',
    purchase_enabled: row.offering_type === 'sale',
  };
}

function mapOrder(row: Order & { order_items?: OrderItem[] }): Order {
  return {
    ...row,
    sale_subtotal: row.sale_subtotal ?? row.purchase_subtotal ?? 0,
    purchase_subtotal: row.purchase_subtotal ?? row.sale_subtotal ?? 0,
    delivery_fee: row.delivery_fee ?? 0,
    fulfillment_method: row.fulfillment_method,
    items: row.order_items ?? row.items,
  };
}

function paginateMeta<T>(items: T[], total: number, page: number, pageSize: number): PageResult<T> {
  return { items, total, page, pageSize };
}

function mapTask(row: DeliveryTask): DeliveryTask {
  return {
    ...row,
    proof_urls: row.proof_urls ?? [],
    proof_notes: row.proof_notes ?? null,
  };
}

function offeringFromLegacyFilter(filters: CatalogFilters): OfferingType | undefined {
  return filters.offeringType;
}

const PRODUCT_SELECT = '*, product_categories(*), event_categories(*)';

const catalog: CatalogRepository = {
  async getProductCategories() {
    const { data, error } = await requireAdminClient()
      .from('product_categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');
    if (error) throw new DomainError('validation', error.message);
    return data ?? [];
  },
  async getEventCategories() {
    const { data, error } = await requireAdminClient()
      .from('event_categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');
    if (error) throw new DomainError('validation', error.message);
    return data ?? [];
  },
  async getProductById(id) {
    const { data } = await requireAdminClient().from('products').select(PRODUCT_SELECT).eq('id', id).maybeSingle();
    return data ? mapProduct(data as Product) : null;
  },
  async getProductBySlug(slug) {
    const { data } = await requireAdminClient()
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();
    return data ? mapProduct(data as Product) : null;
  },
  async searchProducts(filters: CatalogFilters) {
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(filters.pageSize ?? 24, 50);
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    let query = requireAdminClient()
      .from('products')
      .select(PRODUCT_SELECT, { count: 'exact' });
    if (!filters.includeInactive) query = query.eq('is_active', true);
    if (filters.isActive === true) query = query.eq('is_active', true);
    if (filters.isActive === false) query = query.eq('is_active', false);

    const offering = offeringFromLegacyFilter(filters);
    if (offering) query = query.eq('offering_type', offering);
    if (filters.productCategory) query = query.eq('product_category_id', filters.productCategory);
    if (filters.eventCategory) query = query.eq('event_category_id', filters.eventCategory);
    if (filters.featured) query = query.eq('is_featured', true);
    if (filters.query) query = query.or(`name_ar.ilike.%${filters.query}%,name_en.ilike.%${filters.query}%,sku.ilike.%${filters.query}%`);

    const priceColumn = offering === 'sale' ? 'purchase_price' : 'rental_price';
    if (filters.sort === 'price-asc') query = query.order(priceColumn, { ascending: true, nullsFirst: false });
    else if (filters.sort === 'price-desc') query = query.order(priceColumn, { ascending: false, nullsFirst: false });
    else if (filters.sort === 'popular') query = query.order('is_popular', { ascending: false }).order('created_at', { ascending: false });
    else query = query.order('created_at', { ascending: false });

    const { data, count, error } = await query.range(from, to);
    if (error) throw new DomainError('validation', error.message);
    return paginateMeta((data ?? []).map((row) => mapProduct(row as Product)), count ?? 0, page, pageSize);
  },
  async getRelatedProducts(product, limit = 4) {
    const { data } = await requireAdminClient()
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .eq('offering_type', product.offering_type)
      .eq('product_category_id', product.product_category_id)
      .neq('id', product.id)
      .limit(limit);
    return (data ?? []).map((row) => mapProduct(row as Product));
  },
  async getFeaturedProducts(offeringType) {
    let query = requireAdminClient()
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .eq('is_featured', true)
      .limit(8);
    if (offeringType) query = query.eq('offering_type', offeringType);
    const { data } = await query;
    return (data ?? []).map((row) => mapProduct(row as Product));
  },
  async listProductCategories(includeInactive = false) {
    let query = requireAdminClient().from('product_categories').select('*').order('sort_order');
    if (!includeInactive) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) throw new DomainError('validation', error.message);
    return data ?? [];
  },
  async listEventCategories(includeInactive = false) {
    let query = requireAdminClient().from('event_categories').select('*').order('sort_order');
    if (!includeInactive) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) throw new DomainError('validation', error.message);
    return data ?? [];
  },
  async createProduct(product) {
    const { product_categories, event_categories, ...row } = product;
    void product_categories;
    void event_categories;
    const { data, error } = await requireAdminClient().from('products').insert(row).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return mapProduct(data as Product);
  },
  async updateProduct(id, patch) {
    const { product_categories, event_categories, ...row } = patch;
    void product_categories;
    void event_categories;
    const { data, error } = await requireAdminClient().from('products').update(row).eq('id', id).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return mapProduct(data as Product);
  },
  async createProductCategory(category) {
    const { data, error } = await requireAdminClient().from('product_categories').insert(category).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return data;
  },
  async updateProductCategory(id, patch) {
    const { data, error } = await requireAdminClient().from('product_categories').update(patch).eq('id', id).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return data;
  },
};

const inventory: InventoryRepository = {
  async listReservations(productId) {
    let query = requireAdminClient().from('inventory_reservations').select('*');
    if (productId) query = query.eq('product_id', productId);
    const { data } = await query;
    return (data ?? []) as InventoryReservation[];
  },
  async getSnapshot(product, startDate, endDate) {
    if (product.offering_type === 'rental' && startDate && endDate) {
      const { data, error } = await requireAdminClient().rpc('check_rental_availability', {
        p_product_id: product.id,
        p_quantity: 1,
        p_start_date: startDate,
        p_end_date: endDate,
      });
      if (!error && Array.isArray(data) && data[0]) {
        return {
          product_id: product.id,
          total: product.stock_quantity,
          available: Number(data[0].available ?? 0),
          reserved: 0,
          rented: 0,
          damaged: product.damaged_quantity,
          maintenance: product.maintenance_quantity,
        };
      }
    }
    const reservations = await inventory.listReservations(product.id);
    return computeInventorySnapshot(product, reservations, startDate, endDate);
  },
  async reserveRental(input) {
    const { data, error } = await requireAdminClient().rpc('reserve_rental_inventory', {
      p_product_id: input.productId,
      p_order_id: input.orderId,
      p_quantity: input.quantity,
      p_start_date: input.startDate,
      p_end_date: input.endDate,
    });
    if (error) throw new DomainError('insufficientInventory', error.message);
    return {
      id: String(data),
      product_id: input.productId,
      order_id: input.orderId,
      quantity: input.quantity,
      start_date: input.startDate,
      end_date: input.endDate,
      status: 'reserved',
      created_at: new Date().toISOString(),
    };
  },
  async releaseByOrder(orderId) {
    const { data, error } = await requireAdminClient().rpc('release_order_reservations', {
      p_order_id: orderId,
    });
    if (error) throw new DomainError('validation', error.message);
    return Number(data ?? 0);
  },
  async setReservationStatus(orderId, status) {
    const { error } = await requireAdminClient()
      .from('inventory_reservations')
      .update({ status })
      .eq('order_id', orderId)
      .in('status', ['reserved', 'active']);
    if (error) throw new DomainError('validation', error.message);
  },
  async decrementSaleStock(productId, quantity) {
    const { data, error } = await requireAdminClient().rpc('decrement_sale_stock', {
      p_product_id: productId,
      p_quantity: quantity,
    });
    if (error) throw new DomainError('insufficientInventory', error.message);
    return Number(data ?? 0);
  },
  async incrementSaleStock(productId, quantity) {
    const { data, error } = await requireAdminClient().rpc('increment_sale_stock', {
      p_product_id: productId,
      p_quantity: quantity,
    });
    if (error) throw new DomainError('validation', error.message);
    return Number(data ?? 0);
  },
  async restoreSaleStockByOrder(orderId) {
    const { data, error } = await requireAdminClient().rpc('restore_sale_stock', {
      p_order_id: orderId,
    });
    if (error) throw new DomainError('validation', error.message);
    return Number(data ?? 0);
  },
};

const orders: OrderRepository = {
  async getById(id) {
    const { data } = await requireAdminClient()
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', id)
      .maybeSingle();
    return data ? mapOrder(data as Order & { order_items?: OrderItem[] }) : null;
  },
  async getByIds(ids) {
    const unique = [...new Set(ids.filter(Boolean))];
    if (unique.length === 0) return [];
    const { data } = await requireAdminClient()
      .from('orders')
      .select('*, order_items(*)')
      .in('id', unique);
    return (data ?? []).map((row) => mapOrder(row as Order & { order_items?: OrderItem[] }));
  },
  async getByNumber(orderNumber) {
    const { data } = await requireAdminClient()
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', orderNumber)
      .maybeSingle();
    return data ? mapOrder(data as Order & { order_items?: OrderItem[] }) : null;
  },
  async getByClientRequestId(clientRequestId) {
    const { data } = await requireAdminClient()
      .from('orders')
      .select('*, order_items(*)')
      .eq('client_request_id', clientRequestId)
      .maybeSingle();
    return data ? mapOrder(data as Order & { order_items?: OrderItem[] }) : null;
  },
  async listByCustomer(customerId, page = 1, pageSize = 20) {
    const from = (page - 1) * pageSize;
    const { data, count } = await requireAdminClient()
      .from('orders')
      .select('*, order_items(*)', { count: 'exact' })
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1);
    return paginateMeta(
      (data ?? []).map((row) => mapOrder(row as Order & { order_items?: OrderItem[] })),
      count ?? 0,
      page,
      pageSize
    );
  },
  async listAll(page = 1, pageSize = 20) {
    const from = (page - 1) * pageSize;
    const { data, count } = await requireAdminClient()
      .from('orders')
      .select('*, order_items(*)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1);
    return paginateMeta(
      (data ?? []).map((row) => mapOrder(row as Order & { order_items?: OrderItem[] })),
      count ?? 0,
      page,
      pageSize
    );
  },
  async search(filters) {
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(filters.pageSize ?? 20, 50);
    const from = (page - 1) * pageSize;
    let query = requireAdminClient()
      .from('orders')
      .select('*, order_items(*)', { count: 'exact' })
      .order('created_at', { ascending: false });
    if (filters.orderType) query = query.eq('order_type', filters.orderType);
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.fulfillmentMethod) query = query.eq('fulfillment_method', filters.fulfillmentMethod);
    if (filters.branchId) query = query.eq('branch_id', filters.branchId);
    if (filters.from) query = query.gte('created_at', filters.from);
    if (filters.to) query = query.lte('created_at', `${filters.to}T23:59:59.999Z`);
    if (filters.query) {
      const q = filters.query.trim();
      query = query.or(`order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_phone.ilike.%${q}%`);
    }
    const { data, count, error } = await query.range(from, from + pageSize - 1);
    if (error) throw new DomainError('validation', error.message);
    return paginateMeta(
      (data ?? []).map((row) => mapOrder(row as Order & { order_items?: OrderItem[] })),
      count ?? 0,
      page,
      pageSize
    );
  },
  async summarize(from, to) {
    let query = requireAdminClient()
      .from('orders')
      .select('order_type, status, fulfillment_method, total, rental_subtotal, purchase_subtotal, deposit');
    if (from) query = query.gte('created_at', from);
    if (to) query = query.lte('created_at', `${to}T23:59:59.999Z`);
    const { data, error } = await query;
    if (error) throw new DomainError('validation', error.message);
    const rows = data ?? [];
    const byStatus: OrderAggregate['byStatus'] = {};
    let saleOrders = 0;
    let rentalOrders = 0;
    let deliveryOrders = 0;
    let pickupOrders = 0;
    let completed = 0;
    let cancelled = 0;
    let preparing = 0;
    let ready = 0;
    let newOrders = 0;
    let revenue = 0;
    let saleRevenue = 0;
    let rentalRevenue = 0;
    let deposit = 0;
    for (const row of rows) {
      const status = row.status as OrderStatus;
      byStatus[status] = (byStatus[status] ?? 0) + 1;
      if (row.order_type === 'sale') saleOrders += 1;
      if (row.order_type === 'rental') rentalOrders += 1;
      if (row.fulfillment_method === 'delivery') deliveryOrders += 1;
      if (row.fulfillment_method === 'pickup') pickupOrders += 1;
      if (status === 'completed') completed += 1;
      if (status === 'cancelled') cancelled += 1;
      if (status === 'preparing') preparing += 1;
      if (status === 'new') newOrders += 1;
      if (status === 'ready_for_fulfillment' || status === 'ready_for_pickup') ready += 1;
      if (status !== 'cancelled') {
        revenue += Number(row.total ?? 0);
        saleRevenue += Number(row.purchase_subtotal ?? 0);
        rentalRevenue += Number(row.rental_subtotal ?? 0);
        deposit += Number(row.deposit ?? 0);
      }
    }
    return {
      totalOrders: rows.length,
      saleOrders,
      rentalOrders,
      byStatus,
      deliveryOrders,
      pickupOrders,
      completed,
      cancelled,
      preparing,
      ready,
      newOrders,
      revenue,
      saleRevenue,
      rentalRevenue,
      deposit,
    };
  },
  async topProducts(offeringType, from, to, limit = 8) {
    let query = requireAdminClient()
      .from('order_items')
      .select('product_id, quantity, subtotal, item_type, orders!inner(created_at, status, products:product_id(name_ar, name_en, offering_type))');
    if (offeringType) query = query.eq('item_type', offeringType);
    const { data, error } = await query;
    if (error) {
      const fallback = await requireAdminClient()
        .from('order_items')
        .select('product_id, quantity, subtotal, item_type');
      const grouped = new Map<string, TopProductRow>();
      for (const row of fallback.data ?? []) {
        if (offeringType && row.item_type !== offeringType) continue;
        const current = grouped.get(row.product_id) ?? {
          productId: row.product_id,
          nameAr: row.product_id,
          nameEn: row.product_id,
          offeringType: row.item_type as OfferingType,
          quantity: 0,
          revenue: 0,
        };
        current.quantity += Number(row.quantity ?? 0);
        current.revenue += Number(row.subtotal ?? 0);
        grouped.set(row.product_id, current);
      }
      return [...grouped.values()].sort((a, b) => b.quantity - a.quantity).slice(0, limit);
    }
    void from;
    void to;
    const grouped = new Map<string, TopProductRow>();
    for (const row of data ?? []) {
      const current = grouped.get(row.product_id) ?? {
        productId: row.product_id,
        nameAr: row.product_id,
        nameEn: row.product_id,
        offeringType: row.item_type as OfferingType,
        quantity: 0,
        revenue: 0,
      };
      current.quantity += Number(row.quantity ?? 0);
      current.revenue += Number(row.subtotal ?? 0);
      grouped.set(row.product_id, current);
    }
    return [...grouped.values()].sort((a, b) => b.quantity - a.quantity).slice(0, limit);
  },
  async getHistory(orderId) {
    const { data } = await requireAdminClient()
      .from('order_status_history')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at');
    return (data ?? []) as OrderStatusHistory[];
  },
  async create(record) {
    const client = requireAdminClient();
    const { items, ...order } = record.order;
    const { error } = await client.from('orders').insert({
      id: order.id,
      order_number: order.order_number,
      customer_id: order.customer_id,
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      customer_email: order.customer_email,
      status: order.status,
      order_type: order.order_type,
      fulfillment_method: order.fulfillment_method,
      branch_id: order.branch_id,
      delivery_address_id: order.delivery_address_id,
      delivery_fee: order.delivery_fee,
      payment_status: order.payment_status,
      subtotal: order.subtotal,
      rental_subtotal: order.rental_subtotal,
      purchase_subtotal: order.purchase_subtotal,
      discount: order.discount,
      vat: order.vat,
      deposit: order.deposit,
      total: order.total,
      pickup_slot_id: order.pickup_slot_id,
      pickup_date: order.pickup_date,
      pickup_time: order.pickup_time,
      return_date: order.return_date,
      return_time: order.return_time,
      notes: order.notes,
      client_request_id: order.client_request_id || null,
    });
    if (error) {
      if (error.code === '23505' && order.client_request_id) {
        const existing = await orders.getByClientRequestId(order.client_request_id);
        if (existing && existing.status !== 'cancelled') return existing;
      }
      throw new DomainError('validation', error.message);
    }
    if (items?.length) {
      const { error: itemError } = await client.from('order_items').insert(
        items.map((item) => ({
          id: item.id,
          order_id: order.id,
          product_id: item.product_id,
          item_type: item.item_type,
          quantity: item.quantity,
          unit_price: item.unit_price,
          subtotal: item.subtotal,
          rental_start_date: item.rental_start_date,
          rental_end_date: item.rental_end_date,
          rental_days: item.rental_days,
        }))
      );
      if (itemError) throw new DomainError('validation', itemError.message);
    }
    const { error: historyError } = await client.from('order_status_history').insert({
      id: record.history.id,
      order_id: record.history.order_id,
      status: record.history.status,
      note: record.history.note,
      changed_by: record.history.changed_by,
      actor_role: record.history.actor_role,
    });
    if (historyError) throw new DomainError('validation', historyError.message);
    return record.order;
  },
  async updateStatus(orderId, status, history) {
    const client = requireAdminClient();
    const { error } = await client.from('orders').update({ status }).eq('id', orderId);
    if (error) throw new DomainError('validation', error.message);
    const { error: historyError } = await client.from('order_status_history').insert({
      id: history.id,
      order_id: history.order_id,
      status: history.status,
      note: history.note,
      changed_by: history.changed_by,
      actor_role: history.actor_role,
    });
    if (historyError) throw new DomainError('validation', historyError.message);
    const updated = await orders.getById(orderId);
    if (!updated) throw new DomainError('notFound');
    return updated;
  },
  async releaseClientRequestId(orderId) {
    const { error } = await requireAdminClient()
      .from('orders')
      .update({ client_request_id: null })
      .eq('id', orderId);
    if (error) throw new DomainError('validation', error.message);
  },
  async nextOrderSequence() {
    const { data, error } = await requireAdminClient().rpc('next_order_sequence');
    if (!error && data != null) return Number(data);
    const year = new Date().getFullYear();
    const fallback = await requireAdminClient()
      .from('orders')
      .select('order_number')
      .like('order_number', `ALM-${year}-%`)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    const last = fallback.data?.order_number ? Number(String(fallback.data.order_number).split('-')[2] || 0) : 0;
    return last + 1;
  },
};

const branches: BranchRepository = {
  async listActive() {
    const { data } = await requireAdminClient().from('branches').select('*').eq('is_active', true);
    return (data ?? []) as Branch[];
  },
  async listAll() {
    const { data } = await requireAdminClient().from('branches').select('*').order('created_at', { ascending: false });
    return (data ?? []) as Branch[];
  },
  async getById(id) {
    const { data } = await requireAdminClient().from('branches').select('*').eq('id', id).maybeSingle();
    return (data as Branch | null) ?? null;
  },
  async create(branch) {
    const { data, error } = await requireAdminClient().from('branches').insert(branch).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return data as Branch;
  },
  async update(id, patch) {
    const { data, error } = await requireAdminClient().from('branches').update(patch).eq('id', id).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return data as Branch;
  },
  async listPickupSlots(branchId) {
    const { data } = await requireAdminClient()
      .from('pickup_slots')
      .select('*')
      .eq('branch_id', branchId)
      .eq('is_active', true);
    return (data ?? []) as PickupSlot[];
  },
  async listAllPickupSlots(branchId) {
    let query = requireAdminClient().from('pickup_slots').select('*').order('date', { ascending: false });
    if (branchId) query = query.eq('branch_id', branchId);
    const { data } = await query;
    return (data ?? []) as PickupSlot[];
  },
  async getPickupSlot(id) {
    const { data } = await requireAdminClient().from('pickup_slots').select('*').eq('id', id).maybeSingle();
    return (data as PickupSlot | null) ?? null;
  },
  async createPickupSlot(slot) {
    const { data, error } = await requireAdminClient().from('pickup_slots').insert(slot).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return data as PickupSlot;
  },
  async updatePickupSlot(id, patch) {
    const { data, error } = await requireAdminClient().from('pickup_slots').update(patch).eq('id', id).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return data as PickupSlot;
  },
  async countSlotUsage(slotId) {
    const { count } = await requireAdminClient()
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('pickup_slot_id', slotId)
      .neq('status', 'cancelled');
    return count ?? 0;
  },
};

const addresses: AddressRepository = {
  async listByCustomer(customerId) {
    const { data } = await requireAdminClient()
      .from('delivery_addresses')
      .select('*')
      .eq('customer_id', customerId);
    return (data ?? []) as DeliveryAddress[];
  },
  async getById(id) {
    const { data } = await requireAdminClient()
      .from('delivery_addresses')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    return (data as DeliveryAddress | null) ?? null;
  },
  async create(address) {
    const { data, error } = await requireAdminClient()
      .from('delivery_addresses')
      .insert(address)
      .select('*')
      .single();
    if (error) throw new DomainError('validation', error.message);
    return data as DeliveryAddress;
  },
  async update(id, patch) {
    const { data, error } = await requireAdminClient()
      .from('delivery_addresses')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new DomainError('validation', error.message);
    return data as DeliveryAddress;
  },
};

const delivery: DeliveryRepository = {
  async getTaskById(id) {
    const { data } = await requireAdminClient().from('delivery_tasks').select('*').eq('id', id).maybeSingle();
    return data ? mapTask(data as DeliveryTask) : null;
  },
  async listByAgent(agentId) {
    const { data } = await requireAdminClient()
      .from('delivery_tasks')
      .select('*')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false })
      .limit(200);
    return (data ?? []).map((row) => mapTask(row as DeliveryTask));
  },
  async listByOrder(orderId) {
    const { data } = await requireAdminClient().from('delivery_tasks').select('*').eq('order_id', orderId);
    return (data ?? []).map(mapTask);
  },
  async search(filters: DeliverySearchFilters) {
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.min(filters.pageSize ?? 20, 50);
    const from = (page - 1) * pageSize;
    let query = requireAdminClient()
      .from('delivery_tasks')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });
    if (filters.taskType) query = query.eq('task_type', filters.taskType);
    if (filters.agentId === 'unassigned' || filters.status === 'unassigned') {
      query = query.is('agent_id', null);
    } else if (filters.agentId) {
      query = query.eq('agent_id', filters.agentId);
    }
    if (filters.status && filters.status !== 'unassigned') query = query.eq('status', filters.status);
    const { data, count, error } = await query.range(from, from + pageSize - 1);
    if (error) throw new DomainError('validation', error.message);
    return paginateMeta((data ?? []).map(mapTask), count ?? 0, page, pageSize);
  },
  async create(task, history) {
    const client = requireAdminClient();
    const { error } = await client.from('delivery_tasks').insert(task);
    if (error) throw new DomainError('validation', error.message);
    const { error: historyError } = await client.from('delivery_task_status_history').insert(history);
    if (historyError) throw new DomainError('validation', historyError.message);
    return task;
  },
  async updateTask(taskId, patch, history) {
    const client = requireAdminClient();
    const { error } = await client.from('delivery_tasks').update(patch).eq('id', taskId);
    if (error) throw new DomainError('validation', error.message);
    const { error: historyError } = await client.from('delivery_task_status_history').insert(history);
    if (historyError) throw new DomainError('validation', historyError.message);
    const updated = await delivery.getTaskById(taskId);
    if (!updated) throw new DomainError('notFound');
    return updated;
  },
  async getTaskHistory(taskId) {
    const { data } = await requireAdminClient()
      .from('delivery_task_status_history')
      .select('*')
      .eq('task_id', taskId);
    return data ?? [];
  },
};

const returnsRepo: ReturnsRepository = {
  async listByOrder(orderId) {
    const { data } = await requireAdminClient().from('rental_returns').select('*').eq('order_id', orderId);
    return (data ?? []) as RentalReturn[];
  },
  async listAll(page = 1, pageSize = 20) {
    const from = (page - 1) * pageSize;
    const { data, count } = await requireAdminClient()
      .from('rental_returns')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1);
    return paginateMeta((data ?? []) as RentalReturn[], count ?? 0, page, pageSize);
  },
  async create(record, items) {
    const client = requireAdminClient();
    const { error } = await client.from('rental_returns').insert(record);
    if (error) throw new DomainError('validation', error.message);
    if (items.length) {
      const { error: itemError } = await client.from('rental_return_items').insert(items);
      if (itemError) throw new DomainError('validation', itemError.message);
    }
    return { ...record, items };
  },
  async process(returnId, patch) {
    const { data, error } = await requireAdminClient()
      .from('rental_returns')
      .update(patch)
      .eq('id', returnId)
      .select('*')
      .single();
    if (error) throw new DomainError('validation', error.message);
    return data as RentalReturn;
  },
};

const profiles: ProfileRepository = {
  async getById(id) {
    const { data } = await requireAdminClient().from('profiles').select('*').eq('id', id).maybeSingle();
    return (data as Profile | null) ?? null;
  },
  async listByRole(role) {
    const { data } = await requireAdminClient().from('profiles').select('*').eq('role', role).order('full_name');
    return (data ?? []) as Profile[];
  },
  async searchCustomers(query, page = 1, pageSize = 20) {
    const from = (page - 1) * pageSize;
    let q = requireAdminClient()
      .from('profiles')
      .select('*', { count: 'exact' })
      .eq('role', 'customer')
      .order('created_at', { ascending: false });
    if (query?.trim()) {
      const term = query.trim();
      q = q.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`);
    }
    const { data, count, error } = await q.range(from, from + pageSize - 1);
    if (error) throw new DomainError('validation', error.message);
    return paginateMeta((data ?? []) as Profile[], count ?? 0, page, pageSize);
  },
  async update(id, patch) {
    const { data, error } = await requireAdminClient().from('profiles').update(patch).eq('id', id).select('*').single();
    if (error) throw new DomainError('validation', error.message);
    return data as Profile;
  },
};

export const supabaseRepositories: Repositories = {
  catalog,
  inventory,
  orders,
  branches,
  addresses,
  delivery,
  returns: returnsRepo,
  profiles,
};
