import { appConfig } from '@/lib/config/app-config';
import { availableQuantity, canFulfill } from '@/lib/commerce/availability';
import { formatOrderNumber, nextOrderSequence } from '@/lib/commerce/order-number';
import { priceLine, summarizeLines, type CartDraftItem } from '@/lib/commerce/pricing';
import { allowedNextStatuses } from '@/lib/commerce/status';
import {
  mockContactMessages,
  mockFaqs,
  mockOrderHistory,
  mockOrders,
  mockPickupSlots,
  mockProfiles,
  mockReservations,
  mockRentalReturns,
  mockTestimonials,
} from '@/lib/mock';
import { addRuntimeOrder, getRuntimeOrders } from '@/lib/mock/runtime-orders';
import { getProductById, getReservations, listAdminProducts } from '@/lib/services/product.service';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth/session';
import { paginateItems, pageRange } from '@/lib/utils/pagination';
import type {
  AdminDashboardStats,
  CustomerDashboardStats,
  ContactMessage,
  FAQ,
  Order,
  OrderStatus,
  OrderStatusHistory,
  PickupSlot,
  Profile,
  RentalReturn,
  Testimonial,
} from '@/types/database';

function allOrders(): Order[] {
  return [...getRuntimeOrders(), ...mockOrders];
}

export async function listPickupSlots(): Promise<PickupSlot[]> {
  if (appConfig.isDemoMode) {
    return mockPickupSlots.filter((slot) => slot.is_active);
  }
  const supabase = await createClient();
  const { data } = await supabase.from('pickup_slots').select('*').eq('is_active', true).order('slot_date');
  return (data as PickupSlot[]) || [];
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  if (appConfig.isDemoMode) {
    return allOrders().find((order) => order.order_number === orderNumber) || null;
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select('*, order_items(*, products(*)), pickup_slots(*)')
    .eq('order_number', orderNumber)
    .maybeSingle();
  return (data as Order | null) || null;
}

export async function trackOrder(orderNumber: string, phone: string): Promise<Order | null> {
  const normalizedPhone = phone.replace(/\s+/g, '');
  if (appConfig.isDemoMode) {
    return allOrders().find((order) =>
      order.order_number === orderNumber &&
      order.customer_phone.replace(/\s+/g, '') === normalizedPhone
    ) || null;
  }

  const supabase = await createClient();
  const { data } = await supabase.rpc('track_order', {
    p_order_number: orderNumber,
    p_phone: normalizedPhone,
  });
  if (!data) return null;
  return getOrderByNumber(orderNumber);
}

export async function getCustomerOrders(customerId: string): Promise<Order[]> {
  if (appConfig.isDemoMode) {
    return allOrders().filter((order) => order.customer_id === customerId);
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select('*, order_items(*, products(*))')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  return (data as Order[]) || [];
}

export async function getOrderHistory(orderId: string): Promise<OrderStatusHistory[]> {
  if (appConfig.isDemoMode) {
    return mockOrderHistory.filter((item) => item.order_id === orderId);
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from('order_status_history')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at');
  return (data as OrderStatusHistory[]) || [];
}

export async function slotRemaining(slotId: string): Promise<number> {
  const slots = appConfig.isDemoMode
    ? mockPickupSlots
    : await listPickupSlots();
  const slot = slots.find((item) => item.id === slotId);
  if (!slot) return 0;
  const used = allOrders().filter((order) => order.pickup_slot_id === slotId && order.status !== 'cancelled').length;
  if (appConfig.isDemoMode) return Math.max(0, slot.max_orders - used);

  const supabase = await createClient();
  const { data } = await supabase.rpc('pickup_slot_remaining', { p_slot_id: slotId });
  return typeof data === 'number' ? data : slot.max_orders;
}

export async function quoteCart(items: CartDraftItem[]) {
  const lines = [];
  for (const item of items) {
    const product = await getProductById(item.productId);
    if (!product || !product.is_active) {
      return { error: 'product-unavailable' as const };
    }
    const priced = priceLine(product, item);
    if ('error' in priced) return { error: priced.error };

    if (item.itemType === 'rental') {
      const reservations = await getReservations(product.id);
      if (!canFulfill(product, reservations, item.quantity, item.rentalStartDate, item.rentalEndDate)) {
        return { error: 'quantity-unavailable' as const, productId: product.id };
      }
    } else {
      const reservations = await getReservations(product.id);
      if (availableQuantity(product, reservations) < item.quantity) {
        return { error: 'quantity-unavailable' as const, productId: product.id };
      }
    }
    lines.push(priced);
  }
  return { lines, totals: summarizeLines(lines) };
}

export async function createDemoOrder(input: {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  pickupDate: string;
  pickupTime: string;
  pickupSlotId?: string;
  returnDate?: string;
  returnTime?: string;
  notes?: string;
  items: CartDraftItem[];
}): Promise<{ error: string } | { order: Order }> {
  const quoted = await quoteCart(input.items);
  if ('error' in quoted) return { error: quoted.error ?? 'quote-failed' };

  if (input.pickupSlotId) {
    const remaining = await slotRemaining(input.pickupSlotId);
    if (remaining < 1) return { error: 'slot-unavailable' };
  }

  const hasRental = quoted.lines.some((line) => line.itemType === 'rental');
  if (hasRental && (!input.returnDate || input.returnDate <= input.pickupDate)) {
    return { error: 'invalid-return-date' };
  }

  const profile = await getProfile();
  const sequence = nextOrderSequence(allOrders().map((order) => order.order_number), 2026);
  const now = new Date().toISOString();
  const orderId = crypto.randomUUID();
  const order: Order = {
    id: orderId,
    order_number: formatOrderNumber(sequence, 2026),
    customer_id: profile?.id || null,
    customer_name: input.customerName,
    customer_phone: input.customerPhone,
    customer_email: input.customerEmail || null,
    status: 'new',
    order_type: quoted.totals.orderType,
    payment_status: 'pay_on_pickup',
    payment_method: 'pay_on_pickup',
    subtotal: quoted.totals.subtotal,
    rental_subtotal: quoted.totals.rentalSubtotal,
    purchase_subtotal: quoted.totals.purchaseSubtotal,
    discount: quoted.totals.discount,
    vat: quoted.totals.vat,
    deposit: quoted.totals.deposit,
    total: quoted.totals.total,
    pickup_slot_id: input.pickupSlotId || null,
    pickup_date: input.pickupDate,
    pickup_time: input.pickupTime,
    return_date: input.returnDate || null,
    return_time: input.returnTime || null,
    notes: input.notes || null,
    created_at: now,
    updated_at: now,
    order_items: quoted.lines.map((line) => ({
      id: crypto.randomUUID(),
      order_id: orderId,
      product_id: line.productId,
      item_type: line.itemType,
      quantity: line.quantity,
      unit_price: line.unitPrice,
      rental_days: line.rentalDays,
      subtotal: line.subtotal,
      rental_start_date: line.rentalStartDate,
      rental_end_date: line.rentalEndDate,
      created_at: now,
    })),
  };

  addRuntimeOrder(order);
  return { order };
}

export async function getCustomerStats(customerId: string): Promise<CustomerDashboardStats> {
  const orders = await getCustomerOrders(customerId);
  const today = '2026-08-14';
  return {
    totalOrders: orders.length,
    upcomingPickups: orders.filter((order) =>
      ['confirmed', 'preparing', 'ready_for_pickup'].includes(order.status)
    ).length,
    activeRentals: orders.filter((order) => order.status === 'on_rent' || order.status === 'awaiting_return').length,
    returnsDue: orders.filter((order) =>
      (order.status === 'on_rent' || order.status === 'awaiting_return') &&
      order.return_date &&
      order.return_date <= today
    ).length,
  };
}

export async function getAdminStats(): Promise<AdminDashboardStats> {
  if (appConfig.isDemoMode) {
    const orders = allOrders();
    const products = await listAdminProducts();
    return {
      ordersToday: orders.length,
      pendingOrders: orders.filter((order) => ['new', 'under_review'].includes(order.status)).length,
      readyForPickup: orders.filter((order) => order.status === 'ready_for_pickup').length,
      activeRentals: orders.filter((order) => order.status === 'on_rent').length,
      returnsDueToday: orders.filter((order) => order.status === 'awaiting_return' || (order.status === 'on_rent' && order.return_date === '2026-08-14')).length,
      totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
      rentalRevenue: orders.reduce((sum, order) => sum + order.rental_subtotal, 0),
      purchaseRevenue: orders.reduce((sum, order) => sum + order.purchase_subtotal, 0),
      lowStock: products.filter((product) => product.stock_quantity - product.rented_quantity - product.reserved_quantity <= 5).length,
      totalOrders: orders.length,
      rentalOrders: orders.filter((order) => order.order_type === 'rental').length,
      purchaseOrders: orders.filter((order) => order.order_type === 'purchase').length,
    };
  }

  const supabase = await createClient();
  const { data: orders } = await supabase.from('orders').select('status, order_type, total, rental_subtotal, purchase_subtotal, created_at');
  const list = orders || [];
  const { data: products } = await supabase.from('products').select('stock_quantity, reserved_quantity, rented_quantity');
  return {
    ordersToday: list.length,
    pendingOrders: list.filter((order) => order.status === 'new' || order.status === 'under_review').length,
    readyForPickup: list.filter((order) => order.status === 'ready_for_pickup').length,
    activeRentals: list.filter((order) => order.status === 'on_rent').length,
    returnsDueToday: list.filter((order) => order.status === 'awaiting_return').length,
    totalRevenue: list.reduce((sum, order) => sum + Number(order.total), 0),
    rentalRevenue: list.reduce((sum, order) => sum + Number(order.rental_subtotal), 0),
    purchaseRevenue: list.reduce((sum, order) => sum + Number(order.purchase_subtotal), 0),
    lowStock: (products || []).filter((product) => product.stock_quantity - product.rented_quantity - product.reserved_quantity <= 5).length,
    totalOrders: list.length,
    rentalOrders: list.filter((order) => order.order_type === 'rental').length,
    purchaseOrders: list.filter((order) => order.order_type === 'purchase').length,
  };
}

export async function listAdminOrders(status?: OrderStatus) {
  if (appConfig.isDemoMode) {
    const items = status ? allOrders().filter((order) => order.status === status) : allOrders();
    return paginateItems(items, 1, 50);
  }
  const supabase = await createClient();
  let query = supabase.from('orders').select('*, order_items(*)', { count: 'exact' }).order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  const { data, count } = await query;
  return { data: (data as Order[]) || [], count: count || 0 };
}

export async function listAdminCustomers(): Promise<Profile[]> {
  if (appConfig.isDemoMode) return mockProfiles;
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
  return (data as Profile[]) || [];
}

export async function listAdminFaqs(): Promise<FAQ[]> {
  if (appConfig.isDemoMode) return mockFaqs;
  const supabase = await createClient();
  const { data } = await supabase.from('faqs').select('*').order('sort_order');
  return (data as FAQ[]) || [];
}

export async function listAdminTestimonials(): Promise<Testimonial[]> {
  if (appConfig.isDemoMode) return mockTestimonials;
  const supabase = await createClient();
  const { data } = await supabase.from('testimonials').select('*').order('sort_order');
  return (data as Testimonial[]) || [];
}

export async function listAdminMessages(page = 1) {
  if (appConfig.isDemoMode) return paginateItems(mockContactMessages, page);
  const supabase = await createClient();
  const { from, to } = pageRange(page);
  const { data, count } = await supabase
    .from('contact_messages')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  return { data: (data as ContactMessage[]) || [], count: count || 0 };
}

export async function listReturnsDue(): Promise<Order[]> {
  if (appConfig.isDemoMode) {
    return allOrders().filter((order) =>
      ['on_rent', 'awaiting_return'].includes(order.status) && Boolean(order.return_date)
    );
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select('*, order_items(*, products(*))')
    .in('status', ['on_rent', 'awaiting_return']);
  return (data as Order[]) || [];
}

export async function listRentalReturns(): Promise<RentalReturn[]> {
  if (appConfig.isDemoMode) return mockRentalReturns;
  const supabase = await createClient();
  const { data } = await supabase.from('rental_returns').select('*, rental_return_items(*)').order('created_at', { ascending: false });
  return (data as RentalReturn[]) || [];
}

export function canTransition(order: Order, next: OrderStatus): boolean {
  return allowedNextStatuses(order.order_type, order.status).includes(next);
}

export { mockReservations };
