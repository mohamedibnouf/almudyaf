import {
  canAssignDeliveryTasks,
  canManageBranches,
  canManageCatalog,
  canManageCustomers,
  canViewCatalog,
  canViewDeliveryOps,
  canViewInventory,
  canViewReports,
  hasRole,
  type DomainActor,
} from '@/lib/domain/authz';

export interface OpsNavItem {
  href: string;
  labelKey: string;
  children?: Array<{ href: string; labelKey: string }>;
}

export function opsNavigation(actor: DomainActor): OpsNavItem[] {
  const items: OpsNavItem[] = [
    { href: '/admin', labelKey: 'home' },
    {
      href: '/admin/orders',
      labelKey: 'orders',
      children: [
        { href: '/admin/orders', labelKey: 'allOrders' },
        { href: '/admin/orders?type=sale', labelKey: 'saleOrders' },
        { href: '/admin/orders?type=rental', labelKey: 'rentalOrders' },
      ],
    },
  ];

  if (canViewCatalog(actor)) {
    items.push({
      href: '/admin/products',
      labelKey: 'products',
      children: [
        { href: '/admin/products', labelKey: 'allProducts' },
        { href: '/admin/products?type=sale', labelKey: 'saleProducts' },
        { href: '/admin/products?type=rental', labelKey: 'rentalProducts' },
        ...(canManageCatalog(actor) ? [{ href: '/admin/categories', labelKey: 'categories' }] : []),
      ],
    });
  }

  if (canViewInventory(actor)) {
    items.push({ href: '/admin/inventory', labelKey: 'inventory' });
  }

  items.push({
    href: '/admin/rentals',
    labelKey: 'rentals',
    children: [
      { href: '/admin/rentals', labelKey: 'bookings' },
      { href: '/admin/returns', labelKey: 'returns' },
    ],
  });

  if (canViewDeliveryOps(actor)) {
    items.push({
      href: '/admin/delivery',
      labelKey: 'delivery',
      children: [
        { href: '/admin/delivery', labelKey: 'tasks' },
        ...(canAssignDeliveryTasks(actor) ? [{ href: '/admin/delivery/agents', labelKey: 'agents' }] : []),
      ],
    });
  }

  if (canManageBranches(actor)) {
    items.push({ href: '/admin/branches', labelKey: 'branches' });
  }
  if (canManageBranches(actor) || hasRole(actor.profile, ['staff'])) {
    items.push({ href: '/admin/pickup-slots', labelKey: 'pickup' });
  }

  if (canManageCustomers(actor)) {
    items.push({ href: '/admin/customers', labelKey: 'customers' });
  }

  if (canViewReports(actor)) {
    items.push({ href: '/admin/reports', labelKey: 'reports' });
  }

  if (canManageCatalog(actor) || canManageBranches(actor)) {
    items.push({ href: '/admin/settings', labelKey: 'settings' });
  }

  return items;
}
