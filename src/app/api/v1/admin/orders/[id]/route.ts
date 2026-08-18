import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { requireOps } from '@/lib/domain/authz';
import { domainErrorResponse } from '@/lib/api/respond';
import { DomainError } from '@/lib/domain/errors';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { repos, actor } = await getDomainContext();
    requireOps(actor);
    const order = await repos.orders.getById(id);
    if (!order) throw new DomainError('notFound');
    const history = await repos.orders.getHistory(id);
    return NextResponse.json({ order, history });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
