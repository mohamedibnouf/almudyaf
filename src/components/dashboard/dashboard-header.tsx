'use client';

import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { LogOut } from 'lucide-react';
import { signOut } from '@/lib/actions/actions';

export function DashboardHeader({ name, variant = 'user' }: { name: string; variant?: 'user' | 'admin' }) {
  const t = useTranslations();
  const router = useRouter();
  const links = variant === 'admin'
    ? [
        { href: '/admin', label: t('admin.dashboard') },
        { href: '/admin/users', label: t('admin.users') },
        { href: '/admin/settings', label: t('admin.settings') },
      ]
    : [
        { href: '/dashboard', label: t('dashboard.overview') },
        { href: '/dashboard/invitations', label: t('dashboard.invitations') },
        { href: '/dashboard/guests', label: t('dashboard.guests') },
      ];

  const onLogout = async () => {
    await signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="border-b border-border bg-card px-4 md:px-8 py-3 md:h-16 md:py-0 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div className="flex items-center justify-between">
        <p className="font-medium truncate">{name}</p>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <LogOut className="w-4 h-4" />
          {t('common.logout')}
        </button>
      </div>
      <nav className="flex gap-3 overflow-x-auto md:hidden text-sm">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="whitespace-nowrap text-gold">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
