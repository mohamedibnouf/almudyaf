import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export type CardVariant = 'product' | 'admin' | 'agent' | 'default';

export function Card({
  variant = 'default',
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) {
  return (
    <div
      className={cn(
        variant === 'admin' && 'ds-card-admin p-5',
        variant === 'agent' && 'ds-card-agent p-4',
        variant === 'product' && 'ds-card overflow-hidden p-0',
        variant === 'default' && 'ds-card p-6',
        className
      )}
      {...props}
    />
  );
}
