'use client';

import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { adminUpdateOrderStatus } from '@/lib/actions/admin';
import { allowedNextStatuses } from '@/lib/commerce/status';
import type { OrderStatus, OrderType } from '@/types/database';

export function AdminOrderActions({
  orderNumber,
  status,
  orderType,
}: {
  orderNumber: string;
  status: OrderStatus;
  orderType: OrderType;
}) {
  const t = useTranslations('admin');
  const ts = useTranslations('status');
  const router = useRouter();
  const next = allowedNextStatuses(orderType, status);

  return (
    <div className="flex flex-wrap gap-2">
      <span className="text-xs self-center text-gold">{ts(status)}</span>
      {next.map((value) => (
        <button
          key={value}
          type="button"
          className="text-xs rounded-full border border-gold/30 px-3 py-1 text-gold"
          onClick={async () => {
            const result = await adminUpdateOrderStatus(orderNumber, value);
            if (result.error) toast.error(result.error);
            else {
              toast.success(t('confirm'));
              router.refresh();
            }
          }}
        >
          {ts(value)}
        </button>
      ))}
    </div>
  );
}
