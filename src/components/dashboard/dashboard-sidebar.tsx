'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import {
  LayoutDashboard, Mail, Users, BarChart3, User, Settings,
  FolderOpen, Layout, MessageSquare, HelpCircle, Shield,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface SidebarLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface DashboardSidebarProps {
  variant?: 'user' | 'admin';
}

export function DashboardSidebar({ variant = 'user' }: DashboardSidebarProps) {
  const t = useTranslations();
  const pathname = usePathname();

  const userLinks: SidebarLink[] = [
    { href: '/dashboard', label: t('dashboard.overview'), icon: LayoutDashboard },
    { href: '/dashboard/invitations', label: t('dashboard.invitations'), icon: Mail },
    { href: '/dashboard/guests', label: t('dashboard.guests'), icon: Users },
    { href: '/dashboard/analytics', label: t('dashboard.analytics'), icon: BarChart3 },
    { href: '/dashboard/profile', label: t('dashboard.profile'), icon: User },
  ];

  const adminLinks: SidebarLink[] = [
    { href: '/admin', label: t('admin.dashboard'), icon: Shield },
    { href: '/admin/users', label: t('admin.users'), icon: Users },
    { href: '/admin/categories', label: t('admin.categories'), icon: FolderOpen },
    { href: '/admin/templates', label: t('admin.templates'), icon: Layout },
    { href: '/admin/invitations', label: t('admin.invitations'), icon: Mail },
    { href: '/admin/guests', label: t('admin.guests'), icon: Users },
    { href: '/admin/testimonials', label: t('admin.testimonials'), icon: MessageSquare },
    { href: '/admin/faqs', label: t('admin.faqs'), icon: HelpCircle },
    { href: '/admin/messages', label: t('admin.messages'), icon: MessageSquare },
    { href: '/admin/settings', label: t('admin.settings'), icon: Settings },
  ];

  const links = variant === 'admin' ? adminLinks : userLinks;

  return (
    <aside className="w-64 shrink-0 border-e border-border bg-card min-h-screen p-4 hidden md:block">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-8 h-8 rounded-lg gold-gradient flex items-center justify-center">
          <span className="text-charcoal font-bold text-sm">م</span>
        </div>
        <span className="font-bold">{t('common.siteName')}</span>
      </div>
      <nav className="space-y-1">
        {links.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(link.href + '/');
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive
                  ? 'bg-gold/10 text-gold'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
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
