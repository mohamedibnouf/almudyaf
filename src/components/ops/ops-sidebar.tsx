'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/ds/brand-mark';
import { cn } from '@/lib/utils/cn';
import type { OpsNavItem } from '@/lib/ops/nav';

function itemActive(pathname: string, href: string) {
  const path = href.split('?')[0];
  if (path === '/admin') return pathname === '/admin';
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function OpsSidebar({ items, name }: { items: OpsNavItem[]; name: string }) {
  const t = useTranslations('admin');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="space-y-1" aria-label={t('home')}>
      {items.map((item) => {
        const active = itemActive(pathname, item.href);
        return (
          <div key={item.href + item.labelKey}>
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center px-3 py-2.5 rounded-xl text-sm font-medium min-h-11',
                active ? 'bg-gold/10 text-gold' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {t(item.labelKey)}
            </Link>
            {item.children && active && (
              <div className="ms-3 mt-1 space-y-1 border-s border-border ps-3">
                {item.children.map((child) => (
                  <Link
                    key={child.href + child.labelKey}
                    href={child.href}
                    onClick={() => setOpen(false)}
                    className="block text-sm py-2 min-h-11 text-muted-foreground hover:text-gold"
                  >
                    {t(child.labelKey)}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside className="w-64 shrink-0 border-e border-border bg-card min-h-screen p-4 hidden lg:block">
        <Link href="/admin" className="flex items-center gap-2 mb-8 px-2">
          <BrandMark size="sm" />
          <span className="font-bold">{t('home')}</span>
        </Link>
        <p className="px-2 mb-4 text-xs text-muted-foreground truncate">{name}</p>
        {nav}
      </aside>
      <div className="lg:hidden sticky top-0 z-30 bg-background/95 border-b border-border px-4 h-14 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2">
          <BrandMark size="sm" />
          <span className="font-semibold text-sm">{t('home')}</span>
        </Link>
        <button
          type="button"
          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={t('home')}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-background/95 p-4 overflow-y-auto">
          {nav}
        </div>
      )}
    </>
  );
}
