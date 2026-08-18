'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

export function AccountMobileNav() {
  const t = useTranslations('account');
  const pathname = usePathname();
  const links = [
    { href: '/account', label: t('overview') },
    { href: '/account/orders', label: t('orders') },
    { href: '/account/sale-orders', label: t('saleOrders') },
    { href: '/account/rentals', label: t('rentals') },
    { href: '/account/addresses', label: t('addresses') },
    { href: '/account/favorites', label: t('favorites') },
    { href: '/account/profile', label: t('profile') },
  ];

  return (
    <nav className="md:hidden -mx-4 px-4 mb-6 overflow-x-auto" aria-label={t('overview')}>
      <ul className="flex gap-2 pb-1">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== '/account' && pathname.startsWith(link.href));
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  'inline-flex items-center min-h-11 px-4 rounded-full text-sm whitespace-nowrap',
                  active ? 'bg-charcoal text-off-white' : 'bg-card'
                )}
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
