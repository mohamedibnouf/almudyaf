import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { repos } = await getDomainContext();
  const product = await repos.catalog.getProductById(id);
  if (!product || !product.is_active) {
    return NextResponse.json({ error: 'notFound' }, { status: 404 });
  }
  return NextResponse.json({ product });
}
