import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { assignDeliveryAgent, reassignDeliveryTask } from '@/lib/domain/delivery';
import { domainErrorResponse } from '@/lib/api/respond';
import type { DeliveryTaskType } from '@/types/database';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { repos, actor } = await getDomainContext();
    const body = (await request.json()) as { agentId: string; orderId?: string; taskType?: DeliveryTaskType };
    const existing = await repos.delivery.getTaskById(id);
    if (existing) {
      const task = await reassignDeliveryTask(repos, actor, { taskId: id, agentId: body.agentId });
      return NextResponse.json({ task });
    }
    const task = await assignDeliveryAgent(repos, actor, {
      orderId: body.orderId || '',
      agentId: body.agentId,
      taskType: body.taskType || 'delivery',
    });
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
