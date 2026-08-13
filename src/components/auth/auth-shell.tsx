import { Link } from '@/i18n/routing';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 pattern-subtle">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-lg gold-gradient flex items-center justify-center">
            <span className="text-charcoal font-bold text-lg">م</span>
          </div>
        </Link>
        <div className="rounded-3xl border border-border bg-card p-8 shadow-xl shadow-gold/5">
          <h1 className="text-2xl font-bold mb-1 text-center">{title}</h1>
          <p className="text-sm text-muted-foreground mb-6 text-center">{subtitle}</p>
          {children}
        </div>
        {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
      </div>
    </div>
  );
}
