import { NextResponse } from 'next/server';
import { DomainError } from '@/lib/domain/errors';
import { getDomainContext } from '@/lib/domain/context';
import { getOrderForActor } from '@/lib/domain/orders';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { repos, actor } = await getDomainContext();
    const order = await getOrderForActor(repos, actor, id);
    return NextResponse.json({ order });
  } catch (error) {
    const code = error instanceof DomainError ? error.code : 'validation';
    const status = code === 'forbidden' || code === 'unauthorized' ? 403 : code === 'notFound' ? 404 : 400;
    return NextResponse.json({ error: code }, { status });
  }
}
