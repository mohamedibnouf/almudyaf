import { cn } from '@/lib/utils/cn';

export function BrandMark({
  className,
  size = 'md',
}: {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim = size === 'sm' ? 'w-8 h-8 text-sm' : size === 'lg' ? 'w-11 h-11 text-lg' : 'w-9 h-9 text-lg';
  return (
    <div
      className={cn(
        'rounded-lg bg-charcoal text-off-white flex items-center justify-center font-bold shrink-0',
        dim,
        className
      )}
      aria-hidden
    >
      م
    </div>
  );
}
