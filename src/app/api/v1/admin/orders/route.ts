import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { requireOps } from '@/lib/domain/authz';
import { domainErrorResponse } from '@/lib/api/respond';
import type { FulfillmentMethod, OfferingType, OrderStatus } from '@/types/database';

export async function GET(request: Request) {
  try {
    const { repos, actor } = await getDomainContext();
    requireOps(actor);
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const fulfillment = url.searchParams.get('fulfillment');
    const result = await repos.orders.search({
      query: url.searchParams.get('q') || undefined,
      orderType: type === 'sale' || type === 'rental' ? (type as OfferingType) : undefined,
      status: (url.searchParams.get('status') as OrderStatus) || undefined,
      fulfillmentMethod: fulfillment === 'delivery' || fulfillment === 'pickup' ? (fulfillment as FulfillmentMethod) : undefined,
      branchId: url.searchParams.get('branch') || undefined,
      from: url.searchParams.get('from') || undefined,
      to: url.searchParams.get('to') || undefined,
      page: Number(url.searchParams.get('page') || 1),
      pageSize: Number(url.searchParams.get('pageSize') || 20),
    });
    return NextResponse.json(result);
  } catch (error) {
    return domainErrorResponse(error);
  }
}
