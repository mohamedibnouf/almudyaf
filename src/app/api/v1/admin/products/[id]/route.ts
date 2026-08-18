import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { saveAdminProduct } from '@/lib/domain/catalog';
import { domainErrorResponse } from '@/lib/api/respond';
import { DomainError } from '@/lib/domain/errors';
import type { Product } from '@/types/database';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { repos, actor } = await getDomainContext();
    const patch = (await request.json()) as Partial<Product>;
    const existing = await repos.catalog.getProductById(id);
    if (!existing) throw new DomainError('notFound');
    const saved = await saveAdminProduct(repos, actor, { ...existing, ...patch, id });
    return NextResponse.json({ product: saved });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
