import { BrandMark } from '@/components/ds/brand-mark';

/** Simplified mobile-first header foundation for delivery agents. */
export function AgentHeader({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-40 bg-background/95 border-b border-border h-14 px-4 flex items-center gap-3">
      <BrandMark size="sm" />
      <h1 className="font-semibold truncate">{title}</h1>
    </header>
  );
}
