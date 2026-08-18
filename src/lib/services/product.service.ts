import type { EventCategory, OfferingType, Product, ProductCategory } from '@/types/database';
import { getRepositories } from '@/lib/domain/context';
import type { CatalogFilters } from '@/lib/domain/ports';

export interface ProductFilters {
  query?: string;
  productCategory?: string;
  eventCategory?: string;
  operation?: 'rental' | 'purchase' | 'sale' | 'both';
  availability?: 'available' | 'unavailable';
  featured?: boolean;
  sort?: 'newest' | 'popular' | 'price-asc' | 'price-desc';
  rentalStartDate?: string;
  rentalEndDate?: string;
}

function offeringFromOperation(operation?: ProductFilters['operation']): OfferingType | undefined {
  if (operation === 'rental') return 'rental';
  if (operation === 'purchase' || operation === 'sale') return 'sale';
  return undefined;
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  return getRepositories().catalog.getProductCategories();
}

export async function getEventCategories(): Promise<EventCategory[]> {
  return getRepositories().catalog.getEventCategories();
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return getRepositories().catalog.getProductBySlug(slug);
}

export async function getProductById(id: string): Promise<Product | null> {
  return getRepositories().catalog.getProductById(id);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  return getRepositories().catalog.getRelatedProducts(product, limit);
}

export async function getFeaturedProducts(offeringType?: OfferingType): Promise<Product[]> {
  return getRepositories().catalog.getFeaturedProducts(offeringType);
}

export async function getChannelHighlights(offeringType: OfferingType, limit = 4): Promise<Product[]> {
  const featured = await getFeaturedProducts(offeringType);
  if (featured.length > 0) return featured.slice(0, limit);
  const result = await searchCatalogPage({
    operation: offeringType,
    sort: 'newest',
    page: 1,
    pageSize: limit,
  });
  return result.items;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const unique = [...new Set(ids.filter(Boolean))];
  const repos = getRepositories();
  const products = await Promise.all(unique.map((id) => repos.catalog.getProductById(id)));
  return products.filter((product): product is Product => Boolean(product && product.is_active));
}

export async function searchCatalogPage(filters: ProductFilters & { page?: number; pageSize?: number } = {}) {
  const [categories, events] = await Promise.all([getProductCategories(), getEventCategories()]);
  const categoryId = filters.productCategory
    ? categories.find((item) => item.slug === filters.productCategory || item.id === filters.productCategory)?.id
    : undefined;
  const eventId = filters.eventCategory
    ? events.find((item) => item.slug === filters.eventCategory || item.id === filters.eventCategory)?.id
    : undefined;
  const catalogFilters: CatalogFilters = {
    query: filters.query,
    productCategory: categoryId,
    eventCategory: eventId,
    offeringType: offeringFromOperation(filters.operation),
    availability: filters.availability,
    featured: filters.featured,
    sort: filters.sort,
    page: filters.page ?? 1,
    pageSize: Math.min(filters.pageSize ?? 12, 50),
    rentalStartDate: filters.rentalStartDate,
    rentalEndDate: filters.rentalEndDate,
  };
  return getRepositories().catalog.searchProducts(catalogFilters);
}

export async function searchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const result = await searchCatalogPage({ ...filters, page: 1, pageSize: 50 });
  return result.items;
}
