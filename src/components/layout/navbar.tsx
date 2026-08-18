'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { Menu, X, Moon, Sun, Globe, Search, ShoppingBag, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/providers/theme-provider';
import { useCart } from '@/components/providers/cart-provider';
import { BrandMark } from '@/components/ds/brand-mark';
import { SearchDialog } from '@/components/layout/search-dialog';
import { cn } from '@/lib/utils/cn';
import { signOut } from '@/lib/actions/actions';

interface NavbarProps {
  isLoggedIn?: boolean;
  isAdminUser?: boolean;
}

export function Navbar({ isLoggedIn = false, isAdminUser = false }: NavbarProps) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const otherLocale = locale === 'ar' ? 'en' : 'ar';

  const navLinks = [
    { href: '/sale', label: t('sale') },
    { href: '/rental', label: t('rental') },
    { href: '/#occasions', label: t('occasions') },
  ];

  async function handleLogout() {
    await signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-background/90 backdrop-blur-lg border-b border-border">
        <nav className="container mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <BrandMark />
            <span className="font-bold text-lg">{tc('siteName')}</span>
          </Link>

          <div className="hidden lg:flex items-center gap-5 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'ds-nav hover:text-gold transition-colors min-h-11 inline-flex items-center',
                  pathname === link.href.split('#')[0] ? 'text-gold' : 'text-muted-foreground'
                )}
                aria-current={pathname === link.href.split('#')[0] ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg hover:bg-muted"
              aria-label={tc('search')}
            >
              <Search className="w-5 h-5" />
            </button>
            <Link href="/cart" className="relative p-2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg hover:bg-muted" aria-label={t('cart')}>
              <ShoppingBag className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-4 h-4 px-1 rounded-full bg-gold text-charcoal text-[10px] font-bold flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>
            <Link
              href={isLoggedIn ? '/account' : '/login'}
              className="hidden md:inline-flex p-2 min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-muted"
              aria-label={t('account')}
            >
              <User className="w-5 h-5" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="hidden md:inline-flex p-2 rounded-lg hover:bg-muted"
              aria-label={tc('darkMode')}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link
              href={pathname}
              locale={otherLocale}
              className="hidden md:inline-flex p-2 rounded-lg hover:bg-muted items-center gap-1 text-sm"
            >
              <Globe className="w-4 h-4" />
              {tc('language')}
            </Link>
            <div className="hidden md:block ms-1">
              {isLoggedIn ? (
                isAdminUser ? (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm">{tc('admin')}</Button>
                  </Link>
                ) : (
                  <Button variant="outline" size="sm" onClick={handleLogout}>{tc('logout')}</Button>
                )
              ) : (
                <Link href="/login">
                  <Button size="sm">{tc('login')}</Button>
                </Link>
              )}
            </div>
            <button
              className="lg:hidden p-2 min-h-11 min-w-11 inline-flex items-center justify-center"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={tc('menu')}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="lg:hidden bg-background border-b border-border px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-base"
              >
                {link.label}
              </Link>
            ))}
            <Link href={pathname} locale={otherLocale} onClick={() => setMobileOpen(false)} className="block py-2.5">
              {tc('language')}
            </Link>
            <Link
              href={isLoggedIn ? '/account' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5"
            >
              {isLoggedIn ? t('account') : tc('login')}
            </Link>
          </div>
        )}
      </header>
      <div className="h-16" />
      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
    </>
  );
}
