import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

/**
 * Mobile-first agent task card foundation.
 * Presentational only — no delivery business logic.
 */
export function AgentTaskCard({
  title,
  status,
  statusTone = 'info',
  customer,
  orderNumber,
  meta,
  actions,
}: {
  title: string;
  status: string;
  statusTone?: BadgeTone;
  customer?: string;
  orderNumber?: string;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <Card variant="agent" className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="ds-caption mb-1">{orderNumber}</p>
          <h3 className="font-semibold leading-snug">{title}</h3>
          {customer && <p className="text-sm text-muted-foreground mt-1">{customer}</p>}
        </div>
        <Badge tone={statusTone}>{status}</Badge>
      </div>
      {meta && <div className="text-sm text-muted-foreground">{meta}</div>}
      {actions && <div className="flex flex-wrap gap-2 pt-1">{actions}</div>}
    </Card>
  );
}

export function AgentActionButton({
  children,
  variant = 'dark',
}: {
  children: ReactNode;
  variant?: 'primary' | 'dark' | 'secondary';
}) {
  return (
    <Button variant={variant} size="md" className="flex-1 min-w-[44px]">
      {children}
    </Button>
  );
}
