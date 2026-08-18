import type {
  Branch,
  DeliveryAddress,
  DeliveryTask,
  DeliveryTaskStatusHistory,
  InventoryReservation,
  Order,
  OrderStatusHistory,
  PickupSlot,
  Product,
  RentalReturn,
} from '@/types/database';
import {
  demoBranch,
  demoOrders,
  demoPickupSlots,
  demoProducts,
  demoReservations,
  demoStatusHistory,
  demoReturns,
} from '@/lib/demo/data';

interface DemoState {
  products: Product[];
  orders: Order[];
  reservations: InventoryReservation[];
  history: OrderStatusHistory[];
  slots: PickupSlot[];
  branches: Branch[];
  addresses: DeliveryAddress[];
  tasks: DeliveryTask[];
  taskHistory: DeliveryTaskStatusHistory[];
  returns: RentalReturn[];
  orderSequence: number;
}

function cloneState(): DemoState {
  return {
    products: demoProducts.map((p) => ({ ...p })),
    orders: demoOrders.map((o) => ({
      ...o,
      items: o.items?.map((item) => ({ ...item })),
    })),
    reservations: demoReservations.map((r) => ({ ...r })),
    history: demoStatusHistory.map((h) => ({ ...h })),
    slots: demoPickupSlots.map((s) => ({ ...s })),
    branches: [{ ...demoBranch }],
    addresses: [],
    tasks: [],
    taskHistory: [],
    returns: demoReturns.map((r) => ({ ...r, items: r.items?.map((item) => ({ ...item })) })),
    orderSequence: 126,
  };
}

const globalStore = globalThis as typeof globalThis & { __almudyafDemoV2?: DemoState };

export function getDemoStore(): DemoState {
  if (!globalStore.__almudyafDemoV2) {
    globalStore.__almudyafDemoV2 = cloneState();
  }
  return globalStore.__almudyafDemoV2;
}

export function nextDemoOrderSequence(): number {
  const store = getDemoStore();
  const value = store.orderSequence;
  store.orderSequence += 1;
  return value;
}
