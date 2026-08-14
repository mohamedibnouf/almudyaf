'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { Menu, X, Moon, Sun, Globe, Search, ShoppingBag, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/providers/theme-provider';
import { useCart } from '@/components/cart/cart-provider';
import { cn } from '@/lib/utils/cn';

export function Navbar() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const otherLocale = locale === 'ar' ? 'en' : 'ar';

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/products', label: t('nav.products') },
    { href: '/products?operation=rental', label: t('nav.rental') },
    { href: '/products?operation=purchase', label: t('nav.purchase') },
    { href: '/categories', label: t('nav.categories') },
    { href: '/how-it-works', label: t('nav.howItWorks') },
    { href: '/track-order', label: t('nav.track') },
    { href: '/about', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-background/85 backdrop-blur-lg border-b border-border">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-lg gold-gradient flex items-center justify-center">
            <span className="text-charcoal font-bold text-lg">م</span>
          </div>
          <span className="font-bold text-xl">{t('common.siteName')}</span>
        </Link>

        <div className="hidden xl:flex items-center gap-5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-gold whitespace-nowrap',
                pathname === link.href.split('?')[0] ? 'text-gold' : 'text-muted-foreground'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <Link href="/products" className="p-2 rounded-lg hover:bg-muted" aria-label={t('nav.search')}>
            <Search className="w-5 h-5" />
          </Link>
          <Link href="/cart" className="relative p-2 rounded-lg hover:bg-muted">
            <ShoppingBag className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-4 h-4 px-1 rounded-full bg-gold text-charcoal text-[10px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <Link href="/account" className="p-2 rounded-lg hover:bg-muted">
            <User className="w-5 h-5" />
          </Link>
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-muted" aria-label="theme">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <Link href={pathname} locale={otherLocale} className="p-2 rounded-lg hover:bg-muted flex items-center gap-1 text-sm">
            <Globe className="w-4 h-4" />
            {t('common.language')}
          </Link>
        </div>

        <button className="xl:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="xl:hidden bg-background border-b border-border px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="block py-2 hover:text-gold">
              {link.label}
            </Link>
          ))}
          <div className="flex gap-3 pt-3">
            <Link href="/cart" className="flex-1" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full">{t('nav.cart')}</Button>
            </Link>
            <Link href="/account" className="flex-1" onClick={() => setMobileOpen(false)}>
              <Button className="w-full">{t('nav.account')}</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
