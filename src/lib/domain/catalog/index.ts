import type { DomainActor } from '@/lib/domain/authz';
import { canAccessCustomerOrder, canManageCatalog, canManageStock, isStaffOps, requireOps } from '@/lib/domain/authz';
import { DomainError } from '@/lib/domain/errors';
import type { CatalogFilters, Repositories } from '@/lib/domain/ports';
import type { OfferingType, Product, ProductCategory } from '@/types/database';

export async function searchCatalog(repos: Repositories, filters: CatalogFilters) {
  return repos.catalog.searchProducts({
    page: filters.page ?? 1,
    pageSize: Math.min(filters.pageSize ?? 24, 50),
    ...filters,
  });
}

export async function getCatalogProduct(repos: Repositories, slug: string) {
  return repos.catalog.getProductBySlug(slug);
}

export async function assertProductOffering(product: Product, offering: OfferingType) {
  if (product.offering_type !== offering) {
    throw new DomainError(offering === 'sale' ? 'productNotSale' : 'productNotRental');
  }
}

export function unitPriceForProduct(product: Product): number {
  if (product.offering_type === 'rental') return product.rental_price ?? 0;
  return product.purchase_price ?? 0;
}

export async function requireReadableOrderCustomer(
  actor: DomainActor,
  customerId: string | null
) {
  if (isStaffOps(actor.profile) || canAccessCustomerOrder(actor, customerId)) return;
  throw new DomainError('forbidden');
}

export async function saveAdminProduct(
  repos: Repositories,
  actor: DomainActor,
  product: Product
) {
  if (canManageCatalog(actor)) {
    const existing = product.id ? await repos.catalog.getProductById(product.id) : null;
    if (existing) return repos.catalog.updateProduct(existing.id, product);
    return repos.catalog.createProduct({
      ...product,
      id: product.id || crypto.randomUUID(),
    });
  }
  if (canManageStock(actor)) {
    const existing = await repos.catalog.getProductById(product.id);
    if (!existing) throw new DomainError('forbidden');
    return repos.catalog.updateProduct(product.id, {
      stock_quantity: product.stock_quantity,
      damaged_quantity: product.damaged_quantity,
      maintenance_quantity: product.maintenance_quantity,
    });
  }
  throw new DomainError('forbidden');
}

export async function saveAdminCategory(
  repos: Repositories,
  actor: DomainActor,
  category: ProductCategory
) {
  if (!canManageCatalog(actor)) throw new DomainError('forbidden');
  const existing = (await repos.catalog.listProductCategories(true)).find((item) => item.id === category.id);
  return existing
    ? repos.catalog.updateProductCategory(category.id, category)
    : repos.catalog.createProductCategory({
        ...category,
        id: category.id || crypto.randomUUID(),
      });
}

export async function searchAdminCatalog(repos: Repositories, actor: DomainActor, filters: CatalogFilters) {
  requireOps(actor);
  return repos.catalog.searchProducts({
    ...filters,
    includeInactive: true,
    pageSize: Math.min(filters.pageSize ?? 20, 50),
  });
}
