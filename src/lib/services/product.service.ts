import { appConfig } from '@/lib/config/app-config';
import { availableQuantity } from '@/lib/commerce/availability';
import { mockProductCategories, mockProducts, mockReservations } from '@/lib/mock';
import { createClient } from '@/lib/supabase/server';
import type { InventoryReservation, Product, ProductCategory, ProductFilters } from '@/types/database';

function displayPrice(product: Product): number {
  return product.rental_price ?? product.purchase_price ?? 0;
}

function nextDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function applyFilters(
  products: Product[],
  filters: ProductFilters,
  reservations: InventoryReservation[]
): Product[] {
  let items = products.filter((product) => product.is_active);

  if (filters.search) {
    const query = filters.search.trim().toLowerCase();
    items = items.filter((product) =>
      product.name_ar.includes(query) ||
      product.name_en.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query) ||
      (product.product_categories?.name_ar || '').includes(query) ||
      (product.product_categories?.name_en || '').toLowerCase().includes(query)
    );
  }

  if (filters.productCategory) {
    items = items.filter((product) =>
      product.product_category_id === filters.productCategory ||
      product.product_categories?.slug === filters.productCategory
    );
  }

  if (filters.eventCategory) {
    items = items.filter((product) =>
      product.event_category_id === filters.eventCategory ||
      product.event_categories?.slug === filters.eventCategory
    );
  }

  if (filters.operation === 'rental') {
    items = items.filter((product) => product.rental_enabled);
  } else if (filters.operation === 'purchase') {
    items = items.filter((product) => product.purchase_enabled);
  } else if (filters.operation === 'both') {
    items = items.filter((product) => product.rental_enabled && product.purchase_enabled);
  }

  if (filters.featured) {
    items = items.filter((product) => product.is_featured);
  }
  if (filters.popular) {
    items = items.filter((product) => product.is_popular);
  }

  if (filters.availableOn) {
    const start = filters.availableOn;
    const end = nextDate(start);
    items = items.filter((product) => availableQuantity(product, reservations, start, end) > 0);
  } else if (filters.availability === 'available') {
    items = items.filter((product) => availableQuantity(product, reservations) > 0);
  } else if (filters.availability === 'unavailable') {
    items = items.filter((product) => availableQuantity(product, reservations) <= 0);
  }

  if (typeof filters.minPrice === 'number') {
    items = items.filter((product) => displayPrice(product) >= filters.minPrice!);
  }
  if (typeof filters.maxPrice === 'number') {
    items = items.filter((product) => displayPrice(product) <= filters.maxPrice!);
  }

  switch (filters.sort) {
    case 'popular':
      items = [...items].sort((a, b) => Number(b.is_popular) - Number(a.is_popular) || (b.rating || 0) - (a.rating || 0));
      break;
    case 'price_asc':
      items = [...items].sort((a, b) => displayPrice(a) - displayPrice(b));
      break;
    case 'price_desc':
      items = [...items].sort((a, b) => displayPrice(b) - displayPrice(a));
      break;
    default:
      items = [...items].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  return items;
}

export async function listProducts(filters: ProductFilters = {}): Promise<Product[]> {
  if (appConfig.isDemoMode) {
    return applyFilters(mockProducts, filters, mockReservations);
  }

  const supabase = await createClient();
  let query = supabase
    .from('products')
    .select('*, product_categories(*), event_categories(*)')
    .eq('is_active', true);

  if (filters.productCategory) {
    query = query.or(`product_category_id.eq.${filters.productCategory},product_categories.slug.eq.${filters.productCategory}`);
  }
  if (filters.operation === 'rental') query = query.eq('rental_enabled', true);
  if (filters.operation === 'purchase') query = query.eq('purchase_enabled', true);
  if (filters.featured) query = query.eq('is_featured', true);
  if (filters.popular) query = query.eq('is_popular', true);
  if (filters.search) {
    query = query.or(`name_ar.ilike.%${filters.search}%,name_en.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`);
  }

  const [{ data }, reservations] = await Promise.all([
    query.order('created_at', { ascending: false }),
    getReservations(),
  ]);
  return applyFilters((data as Product[]) || [], filters, reservations);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (appConfig.isDemoMode) {
    return mockProducts.find((product) => product.slug === slug && product.is_active) || null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, product_categories(*), event_categories(*), product_images(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  return (data as Product | null) || null;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (appConfig.isDemoMode) {
    return mockProducts.find((product) => product.id === id) || null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, product_categories(*), event_categories(*)')
    .eq('id', id)
    .single();
  return (data as Product | null) || null;
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  const items = await listProducts({
    productCategory: product.product_category_id || undefined,
  });
  return items.filter((item) => item.id !== product.id).slice(0, 4);
}

export async function getReservations(productId?: string): Promise<InventoryReservation[]> {
  if (appConfig.isDemoMode) {
    return productId
      ? mockReservations.filter((item) => item.product_id === productId)
      : mockReservations;
  }

  const supabase = await createClient();
  let query = supabase.from('inventory_reservations').select('*');
  if (productId) query = query.eq('product_id', productId);
  const { data } = await query;
  return (data as InventoryReservation[]) || [];
}

export async function getAvailableForDates(productId: string, startDate?: string, endDate?: string): Promise<number> {
  const product = await getProductById(productId);
  if (!product) return 0;
  const reservations = await getReservations(productId);
  return availableQuantity(product, reservations, startDate, endDate);
}

export async function listAdminProducts(): Promise<Product[]> {
  if (appConfig.isDemoMode) return mockProducts;
  const supabase = await createClient();
  const { data } = await supabase
    .from('products')
    .select('*, product_categories(*), event_categories(*)')
    .order('created_at', { ascending: false });
  return (data as Product[]) || [];
}

export async function listAdminProductCategories(): Promise<ProductCategory[]> {
  if (appConfig.isDemoMode) return mockProductCategories;
  const supabase = await createClient();
  const { data } = await supabase.from('product_categories').select('*').order('sort_order');
  return (data as ProductCategory[]) || [];
}

export async function listAdminEventCategories() {
  if (appConfig.isDemoMode) {
    const { mockEventCategories } = await import('@/lib/mock');
    return mockEventCategories;
  }
  const supabase = await createClient();
  const { data } = await supabase.from('event_categories').select('*').order('sort_order');
  return data || [];
}
