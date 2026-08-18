import { NextResponse } from 'next/server';
import { DomainError } from '@/lib/domain/errors';
import { getDomainContext } from '@/lib/domain/context';
import { checkRentalAvailability, checkSaleAvailability } from '@/lib/domain/inventory';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      productId?: string;
      quantity?: number;
      startDate?: string;
      endDate?: string;
      offeringType?: 'sale' | 'rental';
    };
    if (!body.productId || !body.quantity) {
      return NextResponse.json({ error: 'validation' }, { status: 400 });
    }
    const { repos } = await getDomainContext();
    const offeringType = body.offeringType ?? (body.startDate ? 'rental' : 'sale');
    const result =
      offeringType === 'rental'
        ? await checkRentalAvailability(
            repos,
            body.productId,
            body.quantity,
            body.startDate || '',
            body.endDate || ''
          )
        : await checkSaleAvailability(repos, body.productId, body.quantity);
    return NextResponse.json(result);
  } catch (error) {
    const code = error instanceof DomainError ? error.code : 'validation';
    return NextResponse.json({ error: code }, { status: 400 });
  }
}
