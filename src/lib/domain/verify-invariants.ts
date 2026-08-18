import { canReserveQuantity, computeInventorySnapshot, overlappingReservedQuantity } from '@/lib/domain/inventory/availability';
import { customerVisibleTimeline, isValidOrderStatus } from '@/lib/domain/orders/status';
import { calculateTotals, resolveOrderType } from '@/lib/domain/orders/totals';
import { resolveDeliveryFee } from '@/lib/domain/fulfillment/pricing';
import { canAddProductToChannel, rentalDatesAreValid } from '@/lib/domain/cart/rules';
import {
  canAccessCustomerOrder,
  canAccessAdminArea,
  canAccessAgentArea,
  canAssignDeliveryTasks,
  canManageCatalog,
  canManageStock,
  isOps,
  isValidAssignableRole,
  normalizeRole,
  requireActor,
} from '@/lib/domain/authz';
import { nextAgentTaskStatuses } from '@/lib/domain/delivery';
import { checkoutSchema } from '@/lib/validations/schemas';
import { DomainError } from '@/lib/domain/errors';
import type { InventoryReservation, Product, Profile } from '@/types/database';

const chair: Product = {
  id: 'prod-royal-chair',
  sku: 'CH-ROYAL-01',
  name_ar: 'كرسي',
  name_en: 'Chair',
  slug: 'chair',
  description_ar: '',
  description_en: '',
  specs_ar: null,
  specs_en: null,
  product_category_id: 'p1',
  event_category_id: null,
  images: [],
  visual: { background: '#fff', accent: '#000', icon: 'armchair' },
  offering_type: 'rental',
  rental_enabled: true,
  purchase_enabled: false,
  rental_price: 25,
  purchase_price: 350,
  rental_price_unit: 'piece',
  rental_period_type: 'day',
  minimum_rental_quantity: 1,
  stock_quantity: 100,
  damaged_quantity: 0,
  maintenance_quantity: 0,
  is_featured: false,
  is_new: false,
  is_popular: false,
  is_active: true,
  rating: null,
  created_at: '',
  updated_at: '',
};

function reservation(id: string, qty: number, start: string, end: string): InventoryReservation {
  return {
    id,
    product_id: chair.id,
    order_id: `ord-${id}`,
    quantity: qty,
    start_date: start,
    end_date: end,
    status: 'reserved',
    created_at: '',
  };
}

const customerA: Profile = {
  id: 'cust-a',
  user_id: 'user-a',
  full_name: 'A',
  phone: '0500000001',
  email: 'a@example.com',
  avatar_url: null,
  role: 'customer',
  status: 'active',
  created_at: '',
  updated_at: '',
};

const customerB: Profile = { ...customerA, id: 'cust-b', user_id: 'user-b' };

export function runDomainInvariantChecks(): string[] {
  const failures: string[] = [];
  const check = (name: string, ok: boolean) => {
    if (!ok) failures.push(name);
  };

  check('1. sale cart cannot contain rental item', !canAddProductToChannel('sale', 'rental'));
  check('2. rental cart cannot contain sale item', !canAddProductToChannel('rental', 'sale'));
  check('3. rental unavailable/expired dates cannot be added', !rentalDatesAreValid('2020-01-01', '2020-01-03', '2026-08-17'));
  check('3b. rental end must be after start', !rentalDatesAreValid('2026-08-20', '2026-08-20', '2026-08-17'));

  const pickup = checkoutSchema.safeParse({
    order_type: 'sale',
    fulfillment_method: 'pickup',
    customer_name: 'محمد',
    customer_phone: '0500000124',
    items: [{ productId: 'p1', itemType: 'sale', quantity: 1 }],
  });
  check('4. pickup requires branch', !pickup.success && pickup.error.issues.some((issue) => issue.message === 'pickupRequiresBranch'));

  const delivery = checkoutSchema.safeParse({
    order_type: 'sale',
    fulfillment_method: 'delivery',
    customer_name: 'محمد',
    customer_phone: '0500000124',
    items: [{ productId: 'p1', itemType: 'sale', quantity: 1 }],
  });
  check('5. delivery requires address', !delivery.success && delivery.error.issues.some((issue) => issue.message === 'deliveryRequiresAddress'));

  const pastRentalCheckout = checkoutSchema.safeParse({
    order_type: 'rental',
    fulfillment_method: 'pickup',
    customer_name: 'محمد',
    customer_phone: '0500000124',
    branch_id: 'b1',
    pickup_slot_id: 's1',
    items: [{
      productId: 'p1',
      itemType: 'rental',
      quantity: 1,
      rentalStartDate: '2020-01-01',
      rentalEndDate: '2020-01-03',
    }],
  });
  check('3c. checkout rejects past rental dates', !pastRentalCheckout.success);

  let inactiveRejected = false;
  try {
    requireActor({ profile: { ...customerA, status: 'inactive' } });
  } catch (error) {
    inactiveRejected = error instanceof DomainError && error.code === 'unauthorized';
  }
  check('inactive actor is rejected', inactiveRejected);


  check(
    '6. customer cannot create order for another customer',
    !canAccessCustomerOrder({ profile: customerA }, customerB.id)
  );

  const clientClaimedTotal = 1;
  const serverTotals = calculateTotals([{ itemType: 'sale', subtotal: 200 }], resolveDeliveryFee(200, 'delivery'));
  check('7. server recalculates totals and ignores client total', serverTotals.total !== clientClaimedTotal && serverTotals.subtotal === 200);

  const saleProduct = { ...chair, offering_type: 'sale' as const, rental_enabled: false, purchase_enabled: true, stock_quantity: 2 };
  const saleSnap = computeInventorySnapshot(saleProduct, []);
  check('8. sale cannot oversell inventory', !canReserveQuantity(saleSnap.available, 3) && canReserveQuantity(saleSnap.available, 2));

  const overlap = overlappingReservedQuantity(
    [reservation('a', 60, '2026-08-20', '2026-08-22'), reservation('b', 30, '2026-08-21', '2026-08-23')],
    chair.id,
    '2026-08-21',
    '2026-08-22'
  );
  check('9. rental reservation overlap is enforced', overlap.reserved === 90 && !canReserveQuantity(chair.stock_quantity - overlap.reserved, 20));

  const saleFlow = customerVisibleTimeline('sale', 'pickup');
  const rentalFlow = customerVisibleTimeline('rental', 'delivery');
  check('10. sale tracking flow', saleFlow.includes('ready_for_pickup') && saleFlow.includes('picked_up') && !saleFlow.includes('active_rental'));
  check('10b. rental tracking flow', rentalFlow.includes('active_rental') && rentalFlow.includes('returned') && isValidOrderStatus('rental', 'inspection'));

  let mixedRejected = false;
  try {
    resolveOrderType([{ itemType: 'sale' }, { itemType: 'rental' }]);
  } catch (error) {
    mixedRejected = error instanceof DomainError && error.code === 'mixedOrder';
  }
  check('mixed order cannot be created', mixedRejected);
  check('invalid role rejected', !isValidAssignableRole('superuser'));
  check('user role migrates to customer', normalizeRole('user') === 'customer');
  check('pickup delivery fee is zero', resolveDeliveryFee(100, 'pickup') === 0);

  const staff: Profile = { ...customerA, id: 'staff-1', role: 'staff' };
  const warehouse: Profile = { ...customerA, id: 'wh-1', role: 'warehouse' };
  const agent: Profile = { ...customerA, id: 'agent-1', role: 'delivery_agent' };
  const admin: Profile = { ...customerA, id: 'admin-1', role: 'admin' };

  check('1b. customer cannot access admin', !canAccessAdminArea({ profile: customerA }) && !isOps(customerA));
  check('2b. customer cannot access agent dashboard', !canAccessAgentArea({ profile: customerA }));
  check('3b. agent cannot assign tasks', !canAssignDeliveryTasks({ profile: agent }));
  check('4b. agent next statuses are constrained', nextAgentTaskStatuses('assigned').includes('accepted') && !nextAgentTaskStatuses('assigned').includes('delivered'));
  check('5b. staff cannot perform admin catalog actions', !canManageCatalog({ profile: staff }) && canAccessAdminArea({ profile: staff }));
  check('6b. warehouse can manage stock but not prices/catalog', canManageStock({ profile: warehouse }) && !canManageCatalog({ profile: warehouse }));
  check('7b. admin can manage orders area', canAccessAdminArea({ profile: admin }) && canManageCatalog({ profile: admin }));
  check('8b. agent cannot access admin', !canAccessAdminArea({ profile: agent }) && canAccessAgentArea({ profile: agent }));

  return failures;
}
