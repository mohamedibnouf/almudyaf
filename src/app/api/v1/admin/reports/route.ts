import { NextResponse } from 'next/server';
import { getDomainContext } from '@/lib/domain/context';
import { canViewReports, requireOps } from '@/lib/domain/authz';
import { domainErrorResponse } from '@/lib/api/respond';
import { DomainError } from '@/lib/domain/errors';
import { dateRange } from '@/lib/services/ops.service';

export async function GET(request: Request) {
  try {
    const { repos, actor } = await getDomainContext();
    requireOps(actor);
    if (!canViewReports(actor)) throw new DomainError('forbidden');
    const url = new URL(request.url);
    const range = dateRange(
      url.searchParams.get('preset') || undefined,
      url.searchParams.get('from') || undefined,
      url.searchParams.get('to') || undefined
    );
    const summary = await repos.orders.summarize(range.from, range.to);
    if (url.searchParams.get('format') === 'csv') {
      const csv = [
        'metric,value',
        `totalOrders,${summary.totalOrders}`,
        `saleOrders,${summary.saleOrders}`,
        `rentalOrders,${summary.rentalOrders}`,
        `revenue,${summary.revenue}`,
        `saleRevenue,${summary.saleRevenue}`,
        `rentalRevenue,${summary.rentalRevenue}`,
        `deposit,${summary.deposit}`,
      ].join('\n');
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="almudyaf-reports.csv"',
        },
      });
    }
    return NextResponse.json({ summary, range });
  } catch (error) {
    return domainErrorResponse(error);
  }
}
