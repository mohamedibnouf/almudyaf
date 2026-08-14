export type UserRole = 'user' | 'admin' | 'super_admin';
export type UserStatus = 'active' | 'inactive' | 'suspended';
export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';
export type OrderType = 'rental' | 'purchase' | 'mixed';
export type OrderItemType = 'rental' | 'purchase';
export type OrderStatus =
  | 'new'
  | 'under_review'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'on_rent'
  | 'awaiting_return'
  | 'returned'
  | 'completed'
  | 'cancelled';
export type ReservationStatus = 'reserved' | 'active' | 'released' | 'completed';
export type PaymentStatus = 'pending' | 'pay_on_pickup' | 'paid' | 'refunded';
export type ReturnCondition = 'normal' | 'damaged' | 'missing' | 'mixed';
export type ReturnStatus = 'pending' | 'processed';
export type InventoryCondition = 'available' | 'reserved' | 'rented' | 'damaged' | 'maintenance';
export type RentalPeriodType = 'day' | 'event';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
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
  image_url: string | null;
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
  image_url: string | null;
  parent_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  sku: string;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string | null;
  description_en: string | null;
  specs_ar: string | null;
  specs_en: string | null;
  product_category_id: string | null;
  event_category_id: string | null;
  accent: string;
  rental_enabled: boolean;
  purchase_enabled: boolean;
  rental_price: number | null;
  purchase_price: number | null;
  rental_price_unit: RentalPeriodType;
  minimum_rental_quantity: number;
  stock_quantity: number;
  reserved_quantity: number;
  rented_quantity: number;
  damaged_quantity: number;
  maintenance_quantity: number;
  rating: number | null;
  is_featured: boolean;
  is_popular: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  product_categories?: ProductCategory | null;
  event_categories?: EventCategory | null;
  product_images?: ProductImage[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string | null;
  alt_ar: string | null;
  alt_en: string | null;
  sort_order: number;
}

export interface InventoryReservation {
  id: string;
  product_id: string;
  order_id: string | null;
  quantity: number;
  start_date: string;
  end_date: string;
  status: ReservationStatus;
  created_at: string;
}

export interface PickupSlot {
  id: string;
  slot_date: string;
  start_time: string;
  end_time: string;
  max_orders: number;
  is_active: boolean;
  created_at: string;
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
  payment_status: PaymentStatus;
  payment_method: string;
  subtotal: number;
  rental_subtotal: number;
  purchase_subtotal: number;
  discount: number;
  vat: number;
  deposit: number;
  total: number;
  pickup_slot_id: string | null;
  pickup_date: string;
  pickup_time: string;
  return_date: string | null;
  return_time: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  pickup_slots?: PickupSlot | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  item_type: OrderItemType;
  quantity: number;
  unit_price: number;
  rental_days: number | null;
  subtotal: number;
  rental_start_date: string | null;
  rental_end_date: string | null;
  created_at: string;
  products?: Product | null;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  changed_by: string | null;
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
  status: ReturnStatus;
  processed_by: string | null;
  created_at: string;
  rental_return_items?: RentalReturnItem[];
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
  products?: Product | null;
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

export interface AdminDashboardStats {
  ordersToday: number;
  pendingOrders: number;
  readyForPickup: number;
  activeRentals: number;
  returnsDueToday: number;
  totalRevenue: number;
  rentalRevenue: number;
  purchaseRevenue: number;
  lowStock: number;
  totalOrders: number;
  rentalOrders: number;
  purchaseOrders: number;
}

export interface CustomerDashboardStats {
  totalOrders: number;
  upcomingPickups: number;
  activeRentals: number;
  returnsDue: number;
}

export interface ProductFilters {
  search?: string;
  productCategory?: string;
  eventCategory?: string;
  operation?: 'rental' | 'purchase' | 'both';
  availability?: 'available' | 'unavailable';
  featured?: boolean;
  popular?: boolean;
  sort?: 'newest' | 'popular' | 'price_asc' | 'price_desc';
  minPrice?: number;
  maxPrice?: number;
  availableOn?: string;
}
