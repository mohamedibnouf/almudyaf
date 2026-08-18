import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { isDeliveryAgent } from '@/lib/domain/authz';
import { domainErrorResponse } from '@/lib/api/respond';
import { DomainError } from '@/lib/domain/errors';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { repos, actor } = await getDomainContext();
    if (!isDeliveryAgent(actor.profile)) throw new DomainError('forbidden');
    const task = await repos.delivery.getTaskById(id);
    if (!task || task.agent_id !== actor.profile!.id) throw new DomainError('forbidden');
    return NextResponse.json({ task });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
