import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

interface PaginationProps {
  page: number;
  totalPages: number;
  href: (page: number) => string;
}

export function Pagination({ page, totalPages, href }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, page - 3),
    Math.min(totalPages, page + 2)
  );

  return (
    <nav className="flex items-center justify-center gap-2 mt-8" aria-label="Pagination">
      {page > 1 && (
        <Link href={href(page - 1)} className="px-3 py-2 rounded-xl border border-border text-sm hover:border-gold/40">
          ‹
        </Link>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          className={cn(
            'w-10 h-10 rounded-xl text-sm flex items-center justify-center border',
            p === page ? 'bg-gold/10 border-gold text-gold' : 'border-border hover:border-gold/40'
          )}
        >
          {p}
        </Link>
      ))}
      {page < totalPages && (
        <Link href={href(page + 1)} className="px-3 py-2 rounded-xl border border-border text-sm hover:border-gold/40">
          ›
        </Link>
      )}
    </nav>
  );
}
