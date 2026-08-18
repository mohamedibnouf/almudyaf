import { NextResponse } from 'next/server';
import { DomainError } from '@/lib/domain/errors';
import { getDomainContext } from '@/lib/domain/context';
import { createOrder } from '@/lib/domain/orders';
import { createOrderInputSchema } from '@/lib/validations/schemas';
import { canAccessCustomerOrder, isStaffOps } from '@/lib/domain/authz';

export async function GET(request: Request) {
  const { repos, actor } = await getDomainContext();
  if (!actor.profile) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const url = new URL(request.url);
  const page = Number(url.searchParams.get('page') || 1);
  const pageSize = Number(url.searchParams.get('pageSize') || 20);
  const result = isStaffOps(actor.profile)
    ? await repos.orders.listAll(page, pageSize)
    : await repos.orders.listByCustomer(actor.profile.id, page, pageSize);
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  try {
    const { repos, actor } = await getDomainContext();
    if (!actor.profile) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
    const parsed = createOrderInputSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'validation' },
        { status: 400 }
      );
    }
    const input = parsed.data;
    if (!canAccessCustomerOrder(actor, input.customerId ?? actor.profile.id) && !isStaffOps(actor.profile)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const order = await createOrder(repos, actor, {
      ...input,
      customerId: input.customerId ?? actor.profile.id,
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    const code = error instanceof DomainError ? error.code : 'validation';
    const status = code === 'unauthorized' || code === 'forbidden' ? 403 : 400;
    return NextResponse.json({ error: code }, { status });
  }
}
