'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { Home, ShoppingBag, Armchair, User, Store } from 'lucide-react';
import { useCart } from '@/components/providers/cart-provider';
import { cn } from '@/lib/utils/cn';

export function MobileBottomNav() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const { count } = useCart();

  const items = [
    { href: '/', label: t('home'), icon: Home },
    { href: '/sale', label: t('sale'), icon: Store },
    { href: '/rental', label: t('rental'), icon: Armchair },
    { href: '/cart', label: t('cart'), icon: ShoppingBag },
    { href: '/account', label: t('account'), icon: User },
  ];

  const hidden =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/agent') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/order-confirmation');

  if (hidden) return null;

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label={t('home')}
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium min-h-11',
                  active ? 'text-gold' : 'text-muted-foreground'
                )}
                aria-current={active ? 'page' : undefined}
              >
                <span className={cn('relative rounded-full p-1.5', active && 'bg-gold/15')}>
                  <item.icon className={cn('w-5 h-5', active && 'text-gold')} />
                  {item.href === '/cart' && count > 0 && (
                    <span className="absolute -top-0.5 -end-1.5 min-w-4 h-4 px-1 rounded-full bg-gold text-charcoal text-[9px] font-bold flex items-center justify-center">
                      {count}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
