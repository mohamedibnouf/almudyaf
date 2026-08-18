import { NextResponse } from 'next/server';
import { DomainError } from '@/lib/domain/errors';
import { getDomainContext } from '@/lib/domain/context';
import { listPickupSlots } from '@/lib/domain/branches';

export async function GET(request: Request) {
  try {
    const branchId = new URL(request.url).searchParams.get('branchId');
    if (!branchId) {
      return NextResponse.json({ error: 'pickupRequiresBranch' }, { status: 400 });
    }
    const { repos } = await getDomainContext();
    const slots = await listPickupSlots(repos, branchId);
    return NextResponse.json({ items: slots });
  } catch (error) {
    const code = error instanceof DomainError ? error.code : 'validation';
    return NextResponse.json({ error: code }, { status: 400 });
  }
}
