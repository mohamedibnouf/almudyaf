import { cn } from '@/lib/utils/cn';

interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label, className }: LoadingStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 gap-3', className)} role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}
