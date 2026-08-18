import { Link } from '@/i18n/routing';

export function OpsEmpty({ message }: { message: string }) {
  return (
    <div className="ds-card-admin p-10 text-center text-muted-foreground">{message}</div>
  );
}

export function OpsPager({
  page,
  pageSize,
  total,
  href,
}: {
  page: number;
  pageSize: number;
  total: number;
  href: (page: number) => string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const prev = Math.max(1, page - 1);
  const next = Math.min(pages, page + 1);
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <Link className="min-h-11 inline-flex items-center text-gold" href={href(prev)}>
        ‹
      </Link>
      <span className="text-muted-foreground">
        {page} / {pages}
      </span>
      <Link className="min-h-11 inline-flex items-center text-gold" href={href(next)}>
        ›
      </Link>
    </div>
  );
}
