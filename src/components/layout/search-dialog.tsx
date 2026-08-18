'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Search, X } from 'lucide-react';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { getLocalizedField } from '@/lib/utils/locale';
import type { Locale } from '@/config/site';
import type { Product } from '@/types/database';

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations('catalog');
  const tc = useTranslations('common');
  const tn = useTranslations('nav');
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Product[]>([]);
  const [searched, setSearched] = useState(false);
  const [channel, setChannel] = useState<'sale' | 'rental'>(
    pathname.startsWith('/rental') ? 'rental' : 'sale'
  );
  const scoped = pathname.startsWith('/rental') || pathname.startsWith('/sale');
  const q = query.trim();
  const ready = q.length >= 2;

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const handle = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ q, pageSize: '6', offeringType: channel });
        const response = await fetch(`/api/v1/products?${params.toString()}`);
        const data = (await response.json()) as { items?: Product[] };
        if (!cancelled) {
          setItems(data.items || []);
          setSearched(true);
        }
      } catch {
        if (!cancelled) {
          setItems([]);
          setSearched(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [q, ready, channel, scoped]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onClose();
    router.push(q ? `/${channel}?q=${encodeURIComponent(q)}` : `/${channel}`);
  }

  return (
    <div className="fixed inset-0 z-[80]">
      <button className="absolute inset-0 bg-charcoal/40" aria-label={tc('close')} onClick={onClose} />
      <div className="absolute inset-x-0 top-0 bg-background shadow-xl p-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <form onSubmit={submit} className="container mx-auto flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full rounded-2xl bg-card ps-10 pe-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold/40"
              aria-label={tc('search')}
            />
          </div>
          <Button type="submit" variant="dark">{tc('search')}</Button>
          <Button type="button" variant="ghost" onClick={onClose} aria-label={tc('close')}>
            <X className="w-5 h-5" />
          </Button>
        </form>
        {!scoped && (
          <div className="container mx-auto mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setChannel('sale')}
              className={`min-h-11 px-4 rounded-full text-sm ${channel === 'sale' ? 'bg-charcoal text-off-white' : 'bg-card'}`}
              aria-pressed={channel === 'sale'}
            >
              {tn('sale')}
            </button>
            <button
              type="button"
              onClick={() => setChannel('rental')}
              className={`min-h-11 px-4 rounded-full text-sm ${channel === 'rental' ? 'bg-charcoal text-off-white' : 'bg-card'}`}
              aria-pressed={channel === 'rental'}
            >
              {tn('rental')}
            </button>
          </div>
        )}
        <div className="container mx-auto mt-3 max-h-[60vh] overflow-y-auto">
          {ready && loading && <p className="text-sm text-muted-foreground py-4">{tc('loading')}</p>}
          {ready && !loading && searched && items.length === 0 && (
            <p className="text-sm text-muted-foreground py-4">{t('empty')}</p>
          )}
          {ready && !loading && items.length > 0 && (
            <ul className="divide-y divide-border rounded-2xl bg-card overflow-hidden">
              {items.map((product) => {
                const href = `/${channel}/${product.slug}`;
                return (
                  <li key={product.id}>
                    <Link href={href} onClick={onClose} className="block px-4 py-3 hover:bg-muted">
                      <p className="font-medium">{getLocalizedField(product, 'name', locale)}</p>
                      <p className="text-xs text-gold-dark mt-0.5">
                        {product.offering_type === 'rental' ? tn('rental') : tn('sale')}
                        {product.product_categories
                          ? ` · ${getLocalizedField(product.product_categories, 'name', locale)}`
                          : ''}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
