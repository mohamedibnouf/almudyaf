import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { orderStatusTone } from '@/lib/ui/status-tone';
import { formatSar } from '@/lib/utils/money';
import type { Locale } from '@/config/site';
import type { Order } from '@/types/database';

export async function AccountOrderCard({
  order,
  locale,
}: {
  order: Order;
  locale: string;
}) {
  const t = await getTranslations();
  const loc = locale as Locale;

  return (
    <article className="ds-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="font-semibold">{order.order_number}</p>
        <p className="text-sm text-muted-foreground mt-1">
          {t(`orders.${order.order_type}`)} · {order.created_at.slice(0, 10)}
        </p>
        <p className="text-sm font-medium mt-2">{formatSar(order.total, loc)}</p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Badge tone={orderStatusTone(order.status)}>{t(`orders.${order.status}`)}</Badge>
        <Link href={`/account/orders/${order.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          {t('account.viewOrder')}
        </Link>
      </div>
    </article>
  );
}
