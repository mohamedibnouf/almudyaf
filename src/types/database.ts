export type UserRole =
  | 'customer'
  | 'admin'
  | 'staff'
  | 'warehouse'
  | 'delivery_agent'
  | 'manager'
  | 'user'
  | 'super_admin';

export type ActorRole = UserRole | 'system';

export type UserStatus = 'active' | 'inactive' | 'suspended';
export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export type OfferingType = 'sale' | 'rental';
export type OrderType = OfferingType;
export type ItemType = OfferingType;
export type FulfillmentMethod = 'delivery' | 'pickup';

export const SALE_STATUSES = [
  'new',
  'confirmed',
  'preparing',
  'ready_for_fulfillment',
  'out_for_delivery',
  'ready_for_pickup',
  'delivered',
  'picked_up',
  'completed',
  'cancelled',
] as const;

export const RENTAL_STATUSES = [
  ...SALE_STATUSES,
  'active_rental',
  'return_due',
  'return_in_progress',
  'returned',
  'inspection',
] as const;

export type SaleOrderStatus = (typeof SALE_STATUSES)[number];
export type RentalOrderStatus = (typeof RENTAL_STATUSES)[number];
export type OrderStatus = RentalOrderStatus;

export type DeliveryTaskType = 'delivery' | 'rental_return';

export const DELIVERY_TASK_STATUSES = [
  'assigned',
  'accepted',
  'picked_up',
  'on_the_way',
  'arrived',
  'delivered',
  'failed',
  'return_assigned',
  'return_accepted',
  'return_on_the_way',
  'return_collected',
  'return_delivered_to_branch',
] as const;

export type DeliveryTaskStatus = (typeof DELIVERY_TASK_STATUSES)[number];

export type ReservationStatus = 'reserved' | 'active' | 'released' | 'completed';
export type InventoryStatus = 'available' | 'reserved' | 'rented' | 'damaged' | 'maintenance';
export type ReturnCondition = 'normal' | 'damaged' | 'missing';
export type PaymentStatus = 'unpaid' | 'pay_on_pickup' | 'pending_confirmation' | 'paid';
export type RentalPeriodType = 'day' | 'event';

export const PRIVILEGED_ROLES: UserRole[] = ['admin', 'super_admin', 'manager'];
export const STAFF_OPS_ROLES: UserRole[] = ['admin', 'super_admin', 'manager', 'staff', 'warehouse'];
export const WAREHOUSE_ROLES: UserRole[] = ['admin', 'super_admin', 'manager', 'warehouse'];
export const OPS_ROLES: UserRole[] = ['admin', 'super_admin', 'manager', 'staff', 'warehouse'];

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface Branch {
  id: string;
  name_ar: string;
  name_en: string | null;
  city_ar: string | null;
  city_en: string | null;
  address_ar: string | null;
  address_en: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  working_hours: Record<string, unknown> | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DeliveryAddress {
  id: string;
  customer_id: string;
  label: string | null;
  city: string | null;
  district: string | null;
  street: string | null;
  building_number: string | null;
  additional_information: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface EventCategory {
  id: string;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string | null;
  description_en: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductCategory {
  id: string;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string | null;
  description_en: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVisual {
  background: string;
  accent: string;
  icon: string;
}

export interface Product {
  id: string;
  sku: string;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string;
  description_en: string;
  specs_ar: string | null;
  specs_en: string | null;
  product_category_id: string;
  event_category_id: string | null;
  images: string[];
  visual: ProductVisual;
  offering_type: OfferingType;
  rental_enabled: boolean;
  purchase_enabled: boolean;
  rental_price: number | null;
  purchase_price: number | null;
  rental_price_unit: 'piece' | 'set';
  rental_period_type: RentalPeriodType;
  minimum_rental_quantity: number;
  stock_quantity: number;
  damaged_quantity: number;
  maintenance_quantity: number;
  is_featured: boolean;
  is_new: boolean;
  is_popular: boolean;
  is_active: boolean;
  rating: number | null;
  created_at: string;
  updated_at: string;
  product_categories?: ProductCategory | null;
  event_categories?: EventCategory | null;
}

export interface InventorySnapshot {
  product_id: string;
  total: number;
  available: number;
  reserved: number;
  rented: number;
  damaged: number;
  maintenance: number;
}

export interface InventoryReservation {
  id: string;
  product_id: string;
  order_id: string;
  quantity: number;
  start_date: string;
  end_date: string;
  status: ReservationStatus;
  created_at: string;
}

export interface PickupSlot {
  id: string;
  branch_id: string;
  date: string;
  start_time: string;
  end_time: string;
  max_orders: number;
  is_active: boolean;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  status: OrderStatus;
  order_type: OrderType;
  fulfillment_method: FulfillmentMethod;
  branch_id: string | null;
  delivery_address_id: string | null;
  delivery_fee: number;
  payment_status: PaymentStatus;
  subtotal: number;
  rental_subtotal: number;
  purchase_subtotal: number;
  sale_subtotal: number;
  discount: number;
  vat: number;
  deposit: number;
  total: number;
  pickup_slot_id: string | null;
  pickup_date: string | null;
  pickup_time: string | null;
  return_date: string | null;
  return_time: string | null;
  notes: string | null;
  client_request_id?: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  item_type: ItemType;
  quantity: number;
  unit_price: number;
  subtotal: number;
  rental_start_date: string | null;
  rental_end_date: string | null;
  rental_days: number | null;
  created_at: string;
  product?: Product;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  changed_by: string | null;
  actor_role: ActorRole;
  created_at: string;
}

export interface DeliveryTask {
  id: string;
  order_id: string;
  agent_id: string | null;
  task_type: DeliveryTaskType;
  status: DeliveryTaskStatus;
  scheduled_at: string | null;
  assigned_at: string | null;
  accepted_at: string | null;
  completed_at: string | null;
  notes: string | null;
  proof_urls: string[];
  proof_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeliveryTaskStatusHistory {
  id: string;
  task_id: string;
  status: DeliveryTaskStatus;
  changed_by: string | null;
  actor_role: ActorRole;
  note: string | null;
  created_at: string;
}

export interface RentalReturn {
  id: string;
  order_id: string;
  returned_at: string | null;
  condition: ReturnCondition;
  notes: string | null;
  late_days: number;
  late_fee: number;
  status: 'pending' | 'processed';
  processed_by: string | null;
  created_at: string;
  items?: RentalReturnItem[];
}

export interface RentalReturnItem {
  id: string;
  return_id: string;
  product_id: string;
  expected_quantity: number;
  returned_quantity: number;
  damaged_quantity: number;
  missing_quantity: number;
  notes: string | null;
}

export interface Favorite {
  id: string;
  customer_id: string;
  product_id: string;
  created_at: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string | null;
  content_ar: string;
  content_en: string;
  avatar_url: string | null;
  rating: number;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  id: string;
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: ContactStatus;
  created_at: string;
}

export interface CartLine {
  productId: string;
  itemType: ItemType;
  quantity: number;
  rentalStartDate?: string;
  rentalEndDate?: string;
}

export interface OrderTotals {
  rentalSubtotal: number;
  purchaseSubtotal: number;
  saleSubtotal: number;
  subtotal: number;
  deposit: number;
  discount: number;
  vat: number;
  deliveryFee: number;
  total: number;
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
