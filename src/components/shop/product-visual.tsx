import { LucideIconView } from '@/lib/utils/icons';
import { cn } from '@/lib/utils/cn';
import type { Product } from '@/types/database';

export function ProductVisual({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  return (
    <div
      className={cn('relative overflow-hidden rounded-2xl border border-border', className)}
      style={{ background: `linear-gradient(160deg, ${product.accent}22, #F8F4EC)` }}
    >
      <div className="absolute inset-0 pattern-subtle opacity-60" />
      <div className="relative flex h-full min-h-[180px] flex-col items-center justify-center p-6">
        <div
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/20 bg-card/80"
        >
          <LucideIconView
            name={product.product_categories?.icon}
            className="h-8 w-8 text-gold"
          />
        </div>
        <div className="h-px w-16 bg-gold/50" />
      </div>
    </div>
  );
}
