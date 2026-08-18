'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import {
  Home, Package, CalendarClock, Undo2, Heart, User, ClipboardList, MapPin,
  Shield, Warehouse, Truck, Users, BarChart3, Settings, FolderOpen, type LucideIcon,
} from 'lucide-react';
import { BrandMark } from '@/components/ds/brand-mark';
import { cn } from '@/lib/utils/cn';

interface SidebarLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

export function DashboardSidebar({ variant = 'user' }: { variant?: 'user' | 'admin' }) {
  const t = useTranslations();
  const pathname = usePathname();

  const userLinks: SidebarLink[] = [
    { href: '/account', label: t('account.overview'), icon: Home },
    { href: '/account/orders', label: t('account.orders'), icon: ClipboardList },
    { href: '/account/sale-orders', label: t('account.saleOrders'), icon: Package },
    { href: '/account/rentals', label: t('account.rentals'), icon: Truck },
    { href: '/account/returns', label: t('account.returns'), icon: Undo2 },
    { href: '/account/addresses', label: t('account.addresses'), icon: MapPin },
    { href: '/account/favorites', label: t('account.favorites'), icon: Heart },
    { href: '/account/profile', label: t('account.profile'), icon: User },
  ];

  const adminLinks: SidebarLink[] = [
    { href: '/admin', label: t('admin.dashboard'), icon: Shield },
    { href: '/admin/orders', label: t('admin.orders'), icon: ClipboardList },
    { href: '/admin/products', label: t('admin.products'), icon: Package },
    { href: '/admin/categories', label: t('admin.categories'), icon: FolderOpen },
    { href: '/admin/inventory', label: t('admin.inventory'), icon: Warehouse },
    { href: '/admin/rentals', label: t('admin.rentals'), icon: Truck },
    { href: '/admin/returns', label: t('admin.returns'), icon: Undo2 },
    { href: '/admin/pickup-slots', label: t('admin.pickup'), icon: CalendarClock },
    { href: '/admin/customers', label: t('admin.customers'), icon: Users },
    { href: '/admin/reports', label: t('admin.reports'), icon: BarChart3 },
    { href: '/admin/settings', label: t('admin.settings'), icon: Settings },
  ];

  const links = variant === 'admin' ? adminLinks : userLinks;

  return (
    <aside className="w-64 shrink-0 border-e border-border bg-card min-h-screen p-4 hidden md:block">
      <Link href="/" className="flex items-center gap-2 mb-8 px-2">
        <BrandMark size="sm" />
        <span className="font-bold">{t('common.siteName')}</span>
      </Link>
      <nav className="space-y-1">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== '/account' && link.href !== '/admin' && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 min-h-11 rounded-xl text-sm font-medium transition-colors',
                isActive ? 'bg-gold/10 text-gold' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <link.icon className="w-5 h-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
