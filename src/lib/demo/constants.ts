export const DEMO_SESSION_COOKIE = 'almudyaf_demo_session';
export const CART_STORAGE_KEY = 'almudyaf_cart';
export const SALE_CART_STORAGE_KEY = 'almudyaf_sale_cart';
export const RENTAL_CART_STORAGE_KEY = 'almudyaf_rental_cart';
export const FAVORITES_STORAGE_KEY = 'almudyaf_favorites';
export const DEMO_BRANCH_ID = 'a0000000-0000-4000-8000-000000000001';

export type DemoRole = 'user' | 'admin' | 'staff' | 'warehouse' | 'agent';

export const DEMO_COOKIE_VALUES: Record<DemoRole, string> = {
  user: '1',
  admin: 'admin',
  staff: 'staff',
  warehouse: 'warehouse',
  agent: 'agent',
};

export function parseDemoRole(value: string | undefined | null): DemoRole | null {
  if (value === 'admin') return 'admin';
  if (value === 'staff') return 'staff';
  if (value === 'warehouse') return 'warehouse';
  if (value === 'agent') return 'agent';
  if (value === '1') return 'user';
  return null;
}
