export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="aspect-[4/5] bg-sand animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 bg-warm-sand rounded" />
        <div className="h-5 w-3/4 bg-sand rounded" />
        <div className="h-4 w-24 bg-warm-sand rounded" />
        <div className="h-11 w-full bg-sand rounded-xl" />
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: 8 }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-20 rounded-2xl border border-border bg-sand/80 animate-pulse" />
      ))}
    </div>
  );
}
