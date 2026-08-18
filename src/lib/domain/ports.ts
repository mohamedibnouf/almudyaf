import type {
  Branch,
  DeliveryAddress,
  DeliveryTask,
  DeliveryTaskStatus,
  DeliveryTaskStatusHistory,
  DeliveryTaskType,
  EventCategory,
  FulfillmentMethod,
  InventoryReservation,
  InventorySnapshot,
  OfferingType,
  Order,
  OrderItem,
  OrderStatus,
  OrderStatusHistory,
  PageResult,
  PickupSlot,
  Product,
  ProductCategory,
  Profile,
  RentalReturn,
  RentalReturnItem,
  UserRole,
} from '@/types/database';

export interface CatalogFilters {
  query?: string;
  productCategory?: string;
  eventCategory?: string;
  offeringType?: OfferingType;
  availability?: 'available' | 'unavailable';
  featured?: boolean;
  includeInactive?: boolean;
  isActive?: boolean;
  sort?: 'newest' | 'popular' | 'price-asc' | 'price-desc';
  page?: number;
  pageSize?: number;
  rentalStartDate?: string;
  rentalEndDate?: string;
}

export interface OrderSearchFilters {
  query?: string;
  orderType?: OfferingType;
  status?: OrderStatus;
  fulfillmentMethod?: FulfillmentMethod;
  branchId?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export interface DeliverySearchFilters {
  status?: DeliveryTaskStatus | 'unassigned';
  agentId?: string | 'unassigned';
  taskType?: DeliveryTaskType;
  page?: number;
  pageSize?: number;
}

export interface OrderAggregate {
  totalOrders: number;
  saleOrders: number;
  rentalOrders: number;
  byStatus: Partial<Record<OrderStatus, number>>;
  deliveryOrders: number;
  pickupOrders: number;
  completed: number;
  cancelled: number;
  preparing: number;
  ready: number;
  newOrders: number;
  revenue: number;
  saleRevenue: number;
  rentalRevenue: number;
  deposit: number;
}

export interface TopProductRow {
  productId: string;
  nameAr: string;
  nameEn: string;
  offeringType: OfferingType;
  quantity: number;
  revenue: number;
}

export interface CatalogRepository {
  getProductCategories(): Promise<ProductCategory[]>;
  getEventCategories(): Promise<EventCategory[]>;
  listProductCategories(includeInactive?: boolean): Promise<ProductCategory[]>;
  listEventCategories(includeInactive?: boolean): Promise<EventCategory[]>;
  getProductById(id: string): Promise<Product | null>;
  getProductBySlug(slug: string): Promise<Product | null>;
  searchProducts(filters: CatalogFilters): Promise<PageResult<Product>>;
  getRelatedProducts(product: Product, limit?: number): Promise<Product[]>;
  getFeaturedProducts(offeringType?: OfferingType): Promise<Product[]>;
  createProduct(product: Product): Promise<Product>;
  updateProduct(id: string, patch: Partial<Product>): Promise<Product>;
  createProductCategory(category: ProductCategory): Promise<ProductCategory>;
  updateProductCategory(id: string, patch: Partial<ProductCategory>): Promise<ProductCategory>;
}

export interface InventoryRepository {
  listReservations(productId?: string): Promise<InventoryReservation[]>;
  getSnapshot(product: Product, startDate?: string, endDate?: string): Promise<InventorySnapshot>;
  reserveRental(input: {
    productId: string;
    orderId: string;
    quantity: number;
    startDate: string;
    endDate: string;
  }): Promise<InventoryReservation>;
  decrementSaleStock(productId: string, quantity: number): Promise<number>;
  incrementSaleStock(productId: string, quantity: number): Promise<number>;
  restoreSaleStockByOrder(orderId: string): Promise<number>;
  releaseByOrder(orderId: string): Promise<number>;
  setReservationStatus(orderId: string, status: InventoryReservation['status']): Promise<void>;
}

export interface CreateOrderRecord {
  order: Order;
  items: OrderItem[];
  history: OrderStatusHistory;
}

export interface OrderRepository {
  getById(id: string): Promise<Order | null>;
  getByIds(ids: string[]): Promise<Order[]>;
  getByNumber(orderNumber: string): Promise<Order | null>;
  listByCustomer(customerId: string, page?: number, pageSize?: number): Promise<PageResult<Order>>;
  listAll(page?: number, pageSize?: number): Promise<PageResult<Order>>;
  search(filters: OrderSearchFilters): Promise<PageResult<Order>>;
  summarize(from?: string, to?: string): Promise<OrderAggregate>;
  topProducts(offeringType?: OfferingType, from?: string, to?: string, limit?: number): Promise<TopProductRow[]>;
  getHistory(orderId: string): Promise<OrderStatusHistory[]>;
  getByClientRequestId(clientRequestId: string): Promise<Order | null>;
  create(record: CreateOrderRecord): Promise<Order>;
  updateStatus(orderId: string, status: OrderStatus, history: OrderStatusHistory): Promise<Order>;
  releaseClientRequestId(orderId: string): Promise<void>;
  nextOrderSequence(): Promise<number>;
}

export interface BranchRepository {
  listActive(): Promise<Branch[]>;
  listAll(): Promise<Branch[]>;
  getById(id: string): Promise<Branch | null>;
  create(branch: Branch): Promise<Branch>;
  update(id: string, patch: Partial<Branch>): Promise<Branch>;
  listPickupSlots(branchId: string): Promise<PickupSlot[]>;
  listAllPickupSlots(branchId?: string): Promise<PickupSlot[]>;
  getPickupSlot(id: string): Promise<PickupSlot | null>;
  createPickupSlot(slot: PickupSlot): Promise<PickupSlot>;
  updatePickupSlot(id: string, patch: Partial<PickupSlot>): Promise<PickupSlot>;
  countSlotUsage(slotId: string): Promise<number>;
}

export interface AddressRepository {
  listByCustomer(customerId: string): Promise<DeliveryAddress[]>;
  getById(id: string): Promise<DeliveryAddress | null>;
  create(address: Omit<DeliveryAddress, 'id' | 'created_at' | 'updated_at'> & { id?: string }): Promise<DeliveryAddress>;
  update(id: string, patch: Partial<DeliveryAddress>): Promise<DeliveryAddress>;
}

export interface DeliveryRepository {
  getTaskById(id: string): Promise<DeliveryTask | null>;
  listByAgent(agentId: string): Promise<DeliveryTask[]>;
  listByOrder(orderId: string): Promise<DeliveryTask[]>;
  search(filters: DeliverySearchFilters): Promise<PageResult<DeliveryTask>>;
  create(task: DeliveryTask, history: DeliveryTaskStatusHistory): Promise<DeliveryTask>;
  updateTask(
    taskId: string,
    patch: Partial<DeliveryTask>,
    history: DeliveryTaskStatusHistory
  ): Promise<DeliveryTask>;
  getTaskHistory(taskId: string): Promise<DeliveryTaskStatusHistory[]>;
}

export interface ReturnsRepository {
  listByOrder(orderId: string): Promise<RentalReturn[]>;
  listAll(page?: number, pageSize?: number): Promise<PageResult<RentalReturn>>;
  create(record: RentalReturn, items: RentalReturnItem[]): Promise<RentalReturn>;
  process(returnId: string, patch: Partial<RentalReturn>): Promise<RentalReturn>;
}

export interface ProfileRepository {
  getById(id: string): Promise<Profile | null>;
  listByRole(role: UserRole): Promise<Profile[]>;
  searchCustomers(query?: string, page?: number, pageSize?: number): Promise<PageResult<Profile>>;
  update(id: string, patch: Partial<Pick<Profile, 'status' | 'full_name' | 'phone'>>): Promise<Profile>;
}

export interface Repositories {
  catalog: CatalogRepository;
  inventory: InventoryRepository;
  orders: OrderRepository;
  branches: BranchRepository;
  addresses: AddressRepository;
  delivery: DeliveryRepository;
  returns: ReturnsRepository;
  profiles: ProfileRepository;
}

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
  rentalStartDate?: string;
  rentalEndDate?: string;
}

export interface CreateOrderInput {
  orderType: OfferingType;
  fulfillmentMethod: FulfillmentMethod;
  branchId?: string;
  deliveryAddressId?: string;
  pickupSlotId?: string;
  pickupDate?: string;
  pickupTime?: string;
  returnDate?: string;
  notes?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerId?: string;
  clientRequestId?: string;
  items: CreateOrderItemInput[];
}

export interface AssignDeliveryAgentInput {
  orderId: string;
  agentId: string;
  taskType: DeliveryTaskType;
  scheduledAt?: string;
  notes?: string;
}

export interface UpdateDeliveryTaskInput {
  taskId: string;
  status: DeliveryTaskStatus;
  note?: string;
}

export interface CreateRentalReturnInput {
  orderId: string;
  items: Array<{
    productId: string;
    expectedQuantity: number;
    returnedQuantity: number;
    damagedQuantity?: number;
    missingQuantity?: number;
    notes?: string;
  }>;
  condition?: RentalReturn['condition'];
  notes?: string;
}
