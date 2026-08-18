import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { isDeliveryAgent } from '@/lib/domain/authz';
import { listAgentTasks } from '@/lib/domain/delivery';
import { domainErrorResponse } from '@/lib/api/respond';
import { DomainError } from '@/lib/domain/errors';

export async function GET() {
  try {
    const { repos, actor } = await getDomainContext();
    if (!isDeliveryAgent(actor.profile)) throw new DomainError('forbidden');
    const tasks = await listAgentTasks(repos, actor);
    return NextResponse.json({ items: tasks });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
