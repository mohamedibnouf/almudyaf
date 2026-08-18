import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { listBranches } from '@/lib/domain/branches';

export async function GET() {
  const { repos } = await getDomainContext();
  const branches = await listBranches(repos);
  return NextResponse.json({ items: branches });
}
