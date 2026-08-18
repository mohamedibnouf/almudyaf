import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { updateDeliveryTaskStatus } from '@/lib/domain/delivery';
import { domainErrorResponse } from '@/lib/api/respond';
import type { DeliveryTaskStatus } from '@/types/database';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { repos, actor } = await getDomainContext();
    const body = (await request.json()) as { status: DeliveryTaskStatus; note?: string };
    const task = await updateDeliveryTaskStatus(repos, actor, {
      taskId: id,
      status: body.status,
      note: body.note,
    });
    return NextResponse.json({ task });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
