import type { Order, OrderStatus, PickupSlot } from '@/types/database';
import type { CheckoutInput } from '@/lib/validations/schemas';
import { getDomainActor, getRepositories } from '@/lib/domain/context';
import { DomainError } from '@/lib/domain/errors';
import { createOrder, getOrderForActor, trackOrder as trackOrderDomain, updateOrderStatus as updateOrderStatusDomain } from '@/lib/domain/orders';

function toError(error: unknown): { error: string } {
  if (error instanceof DomainError) return { error: error.code };
  return { error: 'validation' };
}

export async function getPickupSlots(): Promise<PickupSlot[]> {
  const repos = getRepositories();
  const branches = await repos.branches.listActive();
  const slots: PickupSlot[] = [];
  for (const branch of branches) {
    slots.push(...(await repos.branches.listPickupSlots(branch.id)));
  }
  return slots;
}

export async function getSlotUsage(slotId: string): Promise<number> {
  return getRepositories().branches.countSlotUsage(slotId);
}

export async function getOrders(): Promise<Order[]> {
  const result = await getRepositories().orders.listAll(1, 50);
  return result.items;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  return getRepositories().orders.getByNumber(orderNumber);
}

export async function getCustomerOrders(customerId: string): Promise<Order[]> {
  const result = await getRepositories().orders.listByCustomer(customerId, 1, 50);
  return result.items;
}

export async function getCustomerOrder(orderId: string): Promise<Order> {
  return getOrderForActor(getRepositories(), await getDomainActor(), orderId);
}

export async function getOrderHistory(orderId: string) {
  return getRepositories().orders.getHistory(orderId);
}

export async function trackOrder(orderNumber: string, phone: string): Promise<Order | null> {
  return trackOrderDomain(getRepositories(), orderNumber, phone);
}

export async function placeOrder(input: CheckoutInput): Promise<{ error?: string; order?: Order }> {
  try {
    const orderType = input.order_type;
    const lines = input.items;
    if (lines.some((line) => line.itemType !== orderType)) {
      return { error: 'mixedOrder' };
    }
    const actor = await getDomainActor();
    const repos = getRepositories();

    const order = await createOrder(repos, actor, {
      orderType,
      fulfillmentMethod: input.fulfillment_method,
      branchId: input.branch_id,
      deliveryAddressId: input.delivery_address_id,
      pickupSlotId: input.pickup_slot_id,
      pickupDate: input.pickup_date,
      pickupTime: input.pickup_time,
      returnDate: input.return_date,
      notes: input.notes,
      customerName: input.customer_name,
      customerPhone: input.customer_phone,
      customerEmail: input.customer_email,
      customerId: actor.profile?.id,
      clientRequestId: input.client_request_id,
      items: lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
        rentalStartDate: line.itemType === 'rental' ? line.rentalStartDate : undefined,
        rentalEndDate: line.itemType === 'rental' ? line.rentalEndDate : undefined,
      })),
    });
    return { order };
  } catch (error) {
    return toError(error);
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, note?: string): Promise<{ error?: string }> {
  try {
    await updateOrderStatusDomain(getRepositories(), await getDomainActor(), orderId, status, note);
    return {};
  } catch (error) {
    return toError(error);
  }
}

export async function getAdminMetrics() {
  const repos = getRepositories();
  const today = new Date().toISOString().slice(0, 10);
  const summary = await repos.orders.summarize(today, today);
  const month = await repos.orders.summarize();
  return {
    totalOrders: month.totalOrders,
    todayOrders: summary.totalOrders,
    pending: month.newOrders,
    ready: month.ready,
    activeRentals: month.byStatus.active_rental ?? 0,
    returnsDue: month.byStatus.return_due ?? 0,
    revenue: month.revenue,
    rentalRevenue: month.rentalRevenue,
    purchaseRevenue: month.saleRevenue,
    lowStock: (await repos.catalog.searchProducts({ includeInactive: true, page: 1, pageSize: 50 })).items.filter(
      (p) => p.offering_type === 'sale' && p.stock_quantity - p.damaged_quantity - p.maintenance_quantity <= 8
    ).length,
  };
}
