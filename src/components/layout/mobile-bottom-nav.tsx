'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { Home, LayoutGrid, ShoppingBag, PackageSearch, User } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function MobileBottomNav() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const items = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/categories', label: t('categories'), icon: LayoutGrid },
    { href: '/cart', label: t('cart'), icon: ShoppingBag },
    { href: '/account/orders', label: t('orders'), icon: PackageSearch },
    { href: '/account', label: t('account'), icon: User },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[11px]',
                  active ? 'text-gold' : 'text-muted-foreground'
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
