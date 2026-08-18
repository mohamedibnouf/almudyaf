import type { DomainActor } from '@/lib/domain/authz';
import { actorRole, canAccessCustomerOrder, isStaffOps, requireStaffOps } from '@/lib/domain/authz';
import { DomainError } from '@/lib/domain/errors';
import { assertProductOffering, unitPriceForProduct } from '@/lib/domain/catalog';
import { checkRentalAvailability, checkSaleAvailability } from '@/lib/domain/inventory';
import { calculateLineSubtotal, calculateTotals } from '@/lib/domain/orders/totals';
import { canTransitionStatus, isValidOrderStatus } from '@/lib/domain/orders/status';
import { resolveDeliveryFee } from '@/lib/domain/fulfillment/pricing';
import type { CreateOrderInput, Repositories } from '@/lib/domain/ports';
import { rentalDatesAreValid } from '@/lib/domain/cart/rules';
import { generateOrderNumber } from '@/lib/utils/slug';
import type { Order, OrderItem, OrderStatus, OrderStatusHistory } from '@/types/database';

function newId() {
  return crypto.randomUUID();
}

export async function createOrder(
  repos: Repositories,
  actor: DomainActor,
  input: CreateOrderInput
): Promise<Order> {
  if (input.items.length === 0) throw new DomainError('validation');
  if (input.orderType !== 'sale' && input.orderType !== 'rental') {
    throw new DomainError('mixedOrder');
  }
  if (!actor.profile) throw new DomainError('unauthorized');
  if (actor.profile.status !== 'active') throw new DomainError('unauthorized');
  if (input.customerId && input.customerId !== actor.profile.id && !isStaffOps(actor.profile)) {
    throw new DomainError('forbidden');
  }

  const customerId = isStaffOps(actor.profile)
    ? input.customerId ?? actor.profile.id
    : actor.profile.id;

  if (input.clientRequestId) {
    const existing = await repos.orders.getByClientRequestId(input.clientRequestId);
    if (existing) {
      if (existing.customer_id !== customerId && !isStaffOps(actor.profile)) {
        throw new DomainError('forbidden');
      }
      if (existing.status !== 'cancelled') return existing;
      await repos.orders.releaseClientRequestId(existing.id);
    }
  }

  if (input.fulfillmentMethod === 'pickup' && !input.branchId) {
    throw new DomainError('pickupRequiresBranch');
  }
  if (input.fulfillmentMethod === 'delivery' && !input.deliveryAddressId) {
    throw new DomainError('deliveryRequiresAddress');
  }

  if (input.fulfillmentMethod === 'pickup') {
    if (!input.pickupSlotId) throw new DomainError('pickupSlotUnavailable');
    const slot = await repos.branches.getPickupSlot(input.pickupSlotId);
    if (!slot || !slot.is_active) throw new DomainError('pickupSlotUnavailable');
    if (slot.branch_id !== input.branchId) throw new DomainError('pickupSlotBranchMismatch');
    const usage = await repos.branches.countSlotUsage(slot.id);
    if (usage >= slot.max_orders) throw new DomainError('pickupSlotFull');
  }

  if (input.fulfillmentMethod === 'delivery') {
    const address = await repos.addresses.getById(input.deliveryAddressId as string);
    if (!address) throw new DomainError('deliveryRequiresAddress');
    if (actor.profile && address.customer_id !== actor.profile.id && !isStaffOps(actor.profile)) {
      throw new DomainError('forbidden');
    }
  }

  if (input.branchId) {
    const branch = await repos.branches.getById(input.branchId);
    if (!branch || !branch.is_active) throw new DomainError('notFound');
  }

  const builtItems: OrderItem[] = [];
  for (const line of input.items) {
    const product = await repos.catalog.getProductById(line.productId);
    if (!product || !product.is_active) throw new DomainError('productUnavailable');
    assertProductOffering(product, input.orderType);

    if (input.orderType === 'rental') {
      if (!line.rentalStartDate || !line.rentalEndDate || !rentalDatesAreValid(line.rentalStartDate, line.rentalEndDate)) {
        throw new DomainError('invalidRentalDates');
      }
      const availability = await checkRentalAvailability(
        repos,
        product.id,
        line.quantity,
        line.rentalStartDate,
        line.rentalEndDate
      );
      if (!availability.ok) throw new DomainError('insufficientInventory', availability.message);
    } else {
      const availability = await checkSaleAvailability(repos, product.id, line.quantity);
      if (!availability.ok) throw new DomainError('insufficientInventory', availability.message);
    }

    const unitPrice = unitPriceForProduct(product);
    if (!(unitPrice > 0)) throw new DomainError('productUnavailable');
    const { days, subtotal } = calculateLineSubtotal(
      unitPrice,
      line.quantity,
      input.orderType,
      line.rentalStartDate,
      line.rentalEndDate
    );

    builtItems.push({
      id: newId(),
      order_id: '',
      product_id: product.id,
      item_type: input.orderType,
      quantity: line.quantity,
      unit_price: unitPrice,
      subtotal,
      rental_start_date: input.orderType === 'rental' ? line.rentalStartDate || null : null,
      rental_end_date: input.orderType === 'rental' ? line.rentalEndDate || null : null,
      rental_days: input.orderType === 'rental' ? days : null,
      created_at: new Date().toISOString(),
      product,
    });
  }

  const provisional = calculateTotals(builtItems, 0);
  const deliveryFee = resolveDeliveryFee(provisional.subtotal, input.fulfillmentMethod);
  const totals = calculateTotals(builtItems, deliveryFee);
  const sequence = await repos.orders.nextOrderSequence();
  const now = new Date().toISOString();
  const orderId = newId();

  const order: Order = {
    id: orderId,
    order_number: generateOrderNumber(sequence),
    customer_id: customerId,
    customer_name: input.customerName,
    customer_phone: input.customerPhone,
    customer_email: input.customerEmail || null,
    status: 'new',
    order_type: input.orderType,
    fulfillment_method: input.fulfillmentMethod,
    branch_id: input.fulfillmentMethod === 'pickup' ? input.branchId || null : input.branchId || null,
    delivery_address_id: input.fulfillmentMethod === 'delivery' ? input.deliveryAddressId || null : null,
    delivery_fee: totals.deliveryFee,
    payment_status: 'pending_confirmation',
    subtotal: totals.subtotal,
    rental_subtotal: totals.rentalSubtotal,
    purchase_subtotal: totals.saleSubtotal,
    sale_subtotal: totals.saleSubtotal,
    discount: totals.discount,
    vat: totals.vat,
    deposit: totals.deposit,
    total: totals.total,
    pickup_slot_id: input.pickupSlotId || null,
    pickup_date: input.pickupDate || null,
    pickup_time: input.pickupTime || null,
    return_date: input.orderType === 'rental' ? input.returnDate || input.items[0]?.rentalEndDate || null : null,
    return_time: input.orderType === 'rental' ? input.pickupTime || null : null,
    notes: input.notes || null,
    client_request_id: input.clientRequestId || null,
    created_at: now,
    updated_at: now,
    items: builtItems.map((item) => ({ ...item, order_id: orderId })),
  };

  const history: OrderStatusHistory = {
    id: newId(),
    order_id: orderId,
    status: 'new',
    note: 'order created',
    changed_by: actor.profile?.id || null,
    actor_role: actorRole(actor),
    created_at: now,
  };

  const created = await repos.orders.create({
    order,
    items: order.items || [],
    history,
  });

  if (input.orderType === 'rental') {
    try {
      const rentalItems = [...(created.items || [])]
        .filter((item) => item.rental_start_date && item.rental_end_date)
        .sort((a, b) => a.product_id.localeCompare(b.product_id));
      for (const item of rentalItems) {
        await repos.inventory.reserveRental({
          productId: item.product_id,
          orderId: created.id,
          quantity: item.quantity,
          startDate: item.rental_start_date as string,
          endDate: item.rental_end_date as string,
        });
      }
    } catch (error) {
      await repos.inventory.releaseByOrder(created.id);
      const cancelHistory: OrderStatusHistory = {
        id: newId(),
        order_id: created.id,
        status: 'cancelled',
        note: 'reservation failed',
        changed_by: actor.profile?.id || null,
        actor_role: actorRole(actor),
        created_at: new Date().toISOString(),
      };
      await repos.orders.updateStatus(created.id, 'cancelled', cancelHistory);
      await repos.orders.releaseClientRequestId(created.id);
      if (error instanceof DomainError) throw error;
      throw new DomainError('insufficientInventory');
    }
  }

  if (input.orderType === 'sale') {
    const decremented: Array<{ productId: string; quantity: number }> = [];
    try {
      const saleItems = [...(created.items || [])].sort((a, b) => a.product_id.localeCompare(b.product_id));
      for (const item of saleItems) {
        await repos.inventory.decrementSaleStock(item.product_id, item.quantity);
        decremented.push({ productId: item.product_id, quantity: item.quantity });
      }
    } catch (error) {
      for (const entry of [...decremented].reverse()) {
        await repos.inventory.incrementSaleStock(entry.productId, entry.quantity);
      }
      const cancelHistory: OrderStatusHistory = {
        id: newId(),
        order_id: created.id,
        status: 'cancelled',
        note: 'sale stock reservation failed',
        changed_by: actor.profile?.id || null,
        actor_role: actorRole(actor),
        created_at: new Date().toISOString(),
      };
      await repos.orders.updateStatus(created.id, 'cancelled', cancelHistory);
      await repos.orders.releaseClientRequestId(created.id);
      if (error instanceof DomainError) throw error;
      throw new DomainError('insufficientInventory');
    }
  }

  return created;
}

export async function getOrderForActor(
  repos: Repositories,
  actor: DomainActor,
  orderId: string
): Promise<Order> {
  const order = await repos.orders.getById(orderId);
  if (!order) throw new DomainError('notFound');
  if (!canAccessCustomerOrder(actor, order.customer_id) && !isStaffOps(actor.profile)) {
    throw new DomainError('forbidden');
  }
  return order;
}

export async function updateOrderStatus(
  repos: Repositories,
  actor: DomainActor,
  orderId: string,
  status: OrderStatus,
  note?: string
): Promise<Order> {
  requireStaffOps(actor);
  const order = await repos.orders.getById(orderId);
  if (!order) throw new DomainError('notFound');
  if (!isValidOrderStatus(order.order_type, status)) {
    throw new DomainError('invalidStatus');
  }
  if (!canTransitionStatus(order.order_type, order.status, status) && status !== order.status) {
    throw new DomainError('invalidStatus');
  }

  const now = new Date().toISOString();
  const history: OrderStatusHistory = {
    id: newId(),
    order_id: order.id,
    status,
    note: note || null,
    changed_by: actor.profile?.id || null,
    actor_role: actorRole(actor),
    created_at: now,
  };

  const updated = await repos.orders.updateStatus(orderId, status, history);

  if (status === 'cancelled') {
    await repos.inventory.releaseByOrder(orderId);
    if (order.order_type === 'sale') {
      await repos.inventory.restoreSaleStockByOrder(orderId);
    }
  }
  if (status === 'picked_up' || status === 'delivered' || status === 'active_rental') {
    await repos.inventory.setReservationStatus(orderId, 'active');
  }
  if (status === 'returned' || status === 'completed') {
    await repos.inventory.setReservationStatus(orderId, 'completed');
  }

  return updated;
}

export async function trackOrder(
  repos: Repositories,
  orderNumber: string,
  phone: string
): Promise<Order | null> {
  const order = await repos.orders.getByNumber(orderNumber);
  if (!order) return null;
  const normalized = phone.replace(/\s+/g, '');
  if (!order.customer_phone.replace(/\s+/g, '').endsWith(normalized.slice(-8))) return null;
  return order;
}
