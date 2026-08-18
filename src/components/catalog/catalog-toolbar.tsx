'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SlidersHorizontal, X } from 'lucide-react';
import type { EventCategory, OfferingType, ProductCategory } from '@/types/database';
import type { Locale } from '@/config/site';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import type { CatalogQuery } from '@/components/catalog/channel-catalog';

export function CatalogToolbar({
  channel,
  locale,
  query,
  categories,
  events,
  total,
}: {
  channel: OfferingType;
  locale: Locale;
  query: CatalogQuery;
  categories: ProductCategory[];
  events: EventCategory[];
  total: number;
}) {
  const t = useTranslations('catalog');
  const tc = useTranslations('common');
  const [open, setOpen] = useState(false);
  const currentCategory = query.category || '';
  const currentEvent = query.event || '';

  function hrefFor(overrides: { category?: string; event?: string }) {
    const search = new URLSearchParams();
    if (query.q) search.set('q', query.q);
    const category = overrides.category !== undefined ? overrides.category : query.category;
    const event = overrides.event !== undefined ? overrides.event : query.event;
    if (category) search.set('category', category);
    if (event) search.set('event', event);
    if (query.sort && query.sort !== 'newest') search.set('sort', query.sort);
    if (channel === 'rental' && query.start) search.set('start', query.start);
    if (channel === 'rental' && query.end) search.set('end', query.end);
    const qs = search.toString();
    return `/${channel}${qs ? `?${qs}` : ''}`;
  }

  return (
    <div className="mb-8 space-y-4">
      <form method="get" className="flex gap-2">
        <input
          name="q"
          defaultValue={query.q}
          placeholder={t('searchPlaceholder')}
          className="flex-1 min-w-0 h-11 rounded-xl bg-card px-4 shadow-card focus:outline-none focus:ring-2 focus:ring-gold/40"
        />
        {query.category ? <input type="hidden" name="category" value={query.category} /> : null}
        {query.event ? <input type="hidden" name="event" value={query.event} /> : null}
        {query.sort ? <input type="hidden" name="sort" value={query.sort} /> : null}
        {channel === 'rental' && query.start ? <input type="hidden" name="start" value={query.start} /> : null}
        {channel === 'rental' && query.end ? <input type="hidden" name="end" value={query.end} /> : null}
        <Button type="submit" variant="dark">{tc('search')}</Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setOpen(true)}
          className="lg:hidden"
          aria-label={t('filters')}
        >
          <SlidersHorizontal className="w-5 h-5" />
        </Button>
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        <Chip href={hrefFor({ category: '' })} active={!currentCategory} label={t('allCategories')} />
        {categories.map((category) => (
          <Chip
            key={category.id}
            href={hrefFor({ category: category.slug })}
            active={currentCategory === category.slug}
            label={locale === 'ar' ? category.name_ar : category.name_en}
          />
        ))}
      </div>

      {channel === 'rental' ? (
        <form method="get" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
          {query.category ? <input type="hidden" name="category" value={query.category} /> : null}
          {query.event ? <input type="hidden" name="event" value={query.event} /> : null}
          {query.sort ? <input type="hidden" name="sort" value={query.sort} /> : null}
          <input
            type="date"
            name="start"
            defaultValue={query.start}
            aria-label={t('startDate')}
            className="h-11 min-h-11 rounded-xl bg-card px-4 shadow-card"
          />
          <input
            type="date"
            name="end"
            defaultValue={query.end}
            aria-label={t('endDate')}
            className="h-11 min-h-11 rounded-xl bg-card px-4 shadow-card"
          />
          <Button type="submit" variant="dark">{t('applyFilters')}</Button>
        </form>
      ) : null}

      {events.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
          <Chip href={hrefFor({ event: '' })} active={!currentEvent} label={t('allEvents')} />
          {events.map((event) => (
            <Chip
              key={event.id}
              href={hrefFor({ event: event.slug })}
              active={currentEvent === event.slug}
              label={locale === 'ar' ? event.name_ar : event.name_en}
            />
          ))}
        </div>
      ) : null}

      <div className="hidden lg:flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{total} {t('results')}</p>
        <form method="get" className="flex gap-2">
          {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
          {query.category ? <input type="hidden" name="category" value={query.category} /> : null}
          {query.event ? <input type="hidden" name="event" value={query.event} /> : null}
          {channel === 'rental' && query.start ? <input type="hidden" name="start" value={query.start} /> : null}
          {channel === 'rental' && query.end ? <input type="hidden" name="end" value={query.end} /> : null}
          <select name="sort" defaultValue={query.sort || 'newest'} className="rounded-xl bg-card px-3 py-2 min-h-11 text-sm">
            <option value="newest">{t('newest')}</option>
            <option value="popular">{t('popular')}</option>
            <option value="price-asc">{t('priceAsc')}</option>
            <option value="price-desc">{t('priceDesc')}</option>
          </select>
          <Button type="submit" variant="dark" size="sm">{t('applyFilters')}</Button>
        </form>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button className="absolute inset-0 bg-charcoal/40" aria-label={t('filters')} onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-background p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">{t('filters')}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label={tc('close')}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form method="get" className="space-y-3">
              {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
              {channel === 'rental' && query.start ? <input type="hidden" name="start" value={query.start} /> : null}
              {channel === 'rental' && query.end ? <input type="hidden" name="end" value={query.end} /> : null}
              <select name="category" defaultValue={query.category || ''} className="w-full rounded-xl bg-card px-4 py-3 min-h-11">
                <option value="">{t('allCategories')}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {locale === 'ar' ? category.name_ar : category.name_en}
                  </option>
                ))}
              </select>
              <select name="event" defaultValue={query.event || ''} className="w-full rounded-xl bg-card px-4 py-3 min-h-11">
                <option value="">{t('allEvents')}</option>
                {events.map((event) => (
                  <option key={event.id} value={event.slug}>
                    {locale === 'ar' ? event.name_ar : event.name_en}
                  </option>
                ))}
              </select>
              <select name="sort" defaultValue={query.sort || 'newest'} className="w-full rounded-xl bg-card px-4 py-3 min-h-11">
                <option value="newest">{t('newest')}</option>
                <option value="popular">{t('popular')}</option>
                <option value="price-asc">{t('priceAsc')}</option>
                <option value="price-desc">{t('priceDesc')}</option>
              </select>
              <Button type="submit" variant="dark" className="w-full">{t('applyFilters')}</Button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Chip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? 'shrink-0 inline-flex items-center justify-center min-h-11 rounded-full px-4 py-2 text-sm bg-charcoal text-off-white'
          : 'shrink-0 inline-flex items-center justify-center min-h-11 rounded-full px-4 py-2 text-sm bg-card text-foreground'
      }
    >
      {label}
    </Link>
  );
}
