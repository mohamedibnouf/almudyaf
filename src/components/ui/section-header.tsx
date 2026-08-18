import { cn } from '@/lib/utils/cn';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
  className?: string;
}

export function SectionHeader({ title, subtitle, centered = true, className }: SectionHeaderProps) {
  return (
    <div className={cn(centered && 'text-center', 'mb-12', className)}>
      <h2 className="ds-h2 text-foreground mb-3">{title}</h2>
      {subtitle && (
        <p className="ds-body text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
      )}
      <div className={cn('mt-4 h-0.5 w-12 bg-gold', centered ? 'mx-auto' : '')} />
    </div>
  );
}
