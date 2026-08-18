import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { canViewDeliveryOps, requireOps } from '@/lib/domain/authz';
import { domainErrorResponse } from '@/lib/api/respond';
import { DomainError } from '@/lib/domain/errors';
import type { DeliveryTaskStatus, DeliveryTaskType } from '@/types/database';

export async function GET(request: Request) {
  try {
    const { repos, actor } = await getDomainContext();
    requireOps(actor);
    if (!canViewDeliveryOps(actor)) throw new DomainError('forbidden');
    const url = new URL(request.url);
    const status = url.searchParams.get('status') as DeliveryTaskStatus | 'unassigned' | null;
    const result = await repos.delivery.search({
      status: status || undefined,
      taskType: (url.searchParams.get('type') as DeliveryTaskType) || undefined,
      page: Number(url.searchParams.get('page') || 1),
      pageSize: Number(url.searchParams.get('pageSize') || 20),
    });
    return NextResponse.json(result);
  } catch (error) {
    return domainErrorResponse(error);
  }
}
