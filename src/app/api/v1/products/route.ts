import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { searchCatalog } from '@/lib/domain/catalog';
import type { CatalogFilters } from '@/lib/domain/ports';
import type { OfferingType } from '@/types/database';

export async function GET(request: Request) {
  const { repos } = await getDomainContext();
  const url = new URL(request.url);
  const ids = url.searchParams.get('ids');

  if (ids) {
    const unique = [...new Set(ids.split(',').map((id) => id.trim()).filter(Boolean))];
    const products = await Promise.all(unique.map((id) => repos.catalog.getProductById(id)));
    return NextResponse.json({
      items: products.filter((product) => product?.is_active),
    });
  }

  const offering = url.searchParams.get('offeringType');
  const filters: CatalogFilters = {
    query: url.searchParams.get('q') || undefined,
    productCategory: url.searchParams.get('category') || undefined,
    eventCategory: url.searchParams.get('event') || undefined,
    offeringType: offering === 'sale' || offering === 'rental' ? (offering as OfferingType) : undefined,
    sort: (url.searchParams.get('sort') as CatalogFilters['sort']) || 'newest',
    page: Number(url.searchParams.get('page') || 1),
    pageSize: Number(url.searchParams.get('pageSize') || 12),
    availability: (url.searchParams.get('availability') as CatalogFilters['availability']) || undefined,
  };

  const result = await searchCatalog(repos, filters);
  return NextResponse.json(result);
}
