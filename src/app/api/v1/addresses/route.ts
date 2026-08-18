import { NextResponse } from 'next/server';
import { DomainError } from '@/lib/domain/errors';
import { getDomainContext } from '@/lib/domain/context';
import { createCustomerAddress, listCustomerAddresses } from '@/lib/domain/addresses';
import { addressSchema } from '@/lib/validations/schemas';

export async function GET() {
  try {
    const { repos, actor } = await getDomainContext();
    if (!actor.profile) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
    const items = await listCustomerAddresses(repos, actor);
    return NextResponse.json({ items });
  } catch (error) {
    const code = error instanceof DomainError ? error.code : 'validation';
    const status = code === 'unauthorized' || code === 'forbidden' ? 403 : 400;
    return NextResponse.json({ error: code }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const { repos, actor } = await getDomainContext();
    if (!actor.profile) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
    const parsed = addressSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'validation' }, { status: 400 });
    }
    const address = await createCustomerAddress(repos, actor, parsed.data);
    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    const code = error instanceof DomainError ? error.code : 'validation';
    const status = code === 'unauthorized' || code === 'forbidden' ? 403 : 400;
    return NextResponse.json({ error: code }, { status });
  }
}
