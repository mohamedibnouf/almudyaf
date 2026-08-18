import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { requireOps } from '@/lib/domain/authz';
import { saveAdminProduct, searchAdminCatalog } from '@/lib/domain/catalog';
import { domainErrorResponse } from '@/lib/api/respond';
import type { CatalogFilters } from '@/lib/domain/ports';
import type { OfferingType, Product } from '@/types/database';

export async function GET(request: Request) {
  try {
    const { repos, actor } = await getDomainContext();
    requireOps(actor);
    const url = new URL(request.url);
    const offering = url.searchParams.get('type');
    const filters: CatalogFilters = {
      query: url.searchParams.get('q') || undefined,
      offeringType: offering === 'sale' || offering === 'rental' ? (offering as OfferingType) : undefined,
      includeInactive: true,
      page: Number(url.searchParams.get('page') || 1),
      pageSize: Number(url.searchParams.get('pageSize') || 20),
    };
    return NextResponse.json(await searchAdminCatalog(repos, actor, filters));
  } catch (error) {
    return domainErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const { repos, actor } = await getDomainContext();
    const product = (await request.json()) as Product;
    const saved = await saveAdminProduct(repos, actor, product);
    return NextResponse.json({ product: saved }, { status: 201 });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
