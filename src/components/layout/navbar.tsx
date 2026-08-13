'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { Menu, X, Moon, Sun, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/providers/theme-provider';
import { cn } from '@/lib/utils/cn';

export function Navbar() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/about', label: t('nav.about') },
    { href: '/#categories', label: t('nav.categories') },
    { href: '/#designs', label: t('nav.designs') },
    { href: '/#how-it-works', label: t('nav.howItWorks') },
    { href: '/#faq', label: t('nav.faq') },
    { href: '/contact', label: t('nav.contact') },
  ];

  const otherLocale = locale === 'ar' ? 'en' : 'ar';

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg gold-gradient flex items-center justify-center">
            <span className="text-charcoal font-bold text-lg">م</span>
          </div>
          <span className="font-bold text-xl text-foreground">{t('common.siteName')}</span>
        </Link>

        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-gold',
                pathname === link.href ? 'text-gold' : 'text-muted-foreground'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <Link
            href={pathname}
            locale={otherLocale}
            className="p-2 rounded-lg hover:bg-muted transition-colors flex items-center gap-1 text-sm"
          >
            <Globe className="w-4 h-4" />
            {t('common.language')}
          </Link>
          <Link href="/login">
            <Button variant="ghost" size="sm">{t('common.login')}</Button>
          </Link>
          <Link href="/register">
            <Button size="sm">{t('nav.startNow')}</Button>
          </Link>
        </div>

        <button
          className="lg:hidden p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden bg-background border-b border-border px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-foreground hover:text-gold transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div className="flex items-center gap-3 pt-3 border-t border-border">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-muted">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link href={pathname} locale={otherLocale} className="p-2 rounded-lg hover:bg-muted text-sm">
              {t('common.language')}
            </Link>
          </div>
          <div className="flex gap-3 pt-2">
            <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full">{t('common.login')}</Button>
            </Link>
            <Link href="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
              <Button className="w-full">{t('nav.startNow')}</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
