'use client';

import { useRouter } from '@/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { EventCategory, ProductCategory, ProductFilters } from '@/types/database';
import { getLocalizedField } from '@/lib/utils/locale';
import type { Locale } from '@/config/site';

export function ProductFiltersForm({
  productCategories,
  eventCategories,
  current,
}: {
  productCategories: ProductCategory[];
  eventCategories: EventCategory[];
  current: ProductFilters;
}) {
  const t = useTranslations('filters');
  const locale = useLocale() as Locale;
  const router = useRouter();

  const apply = (patch: Partial<ProductFilters>) => {
    const next: ProductFilters = { ...current, ...patch };
    const params = new URLSearchParams();
    if (next.search) params.set('q', next.search);
    if (next.productCategory) params.set('category', next.productCategory);
    if (next.eventCategory) params.set('event', next.eventCategory);
    if (next.operation) params.set('operation', next.operation);
    if (next.availability) params.set('availability', next.availability);
    if (next.availableOn) params.set('date', next.availableOn);
    if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
    router.push(`/products${params.toString() ? `?${params}` : ''}`);
  };

  return (
    <form className="rounded-3xl border border-border bg-card p-4 space-y-4 h-fit" onSubmit={(event) => event.preventDefault()}>
      <Input
        label={t('search')}
        defaultValue={current.search}
        onBlur={(event) => apply({ search: event.target.value.trim() || undefined })}
      />
      <Select label={t('operation')} defaultValue={current.operation || ''} onChange={(event) => apply({ operation: (event.target.value || undefined) as ProductFilters['operation'] })}>
        <option value="">{t('operation')}</option>
        <option value="rental">{t('rental')}</option>
        <option value="purchase">{t('purchase')}</option>
        <option value="both">{t('both')}</option>
      </Select>
      <Select label={t('category')} defaultValue={current.productCategory || ''} onChange={(event) => apply({ productCategory: event.target.value || undefined })}>
        <option value="">{t('category')}</option>
        {productCategories.map((category) => (
          <option key={category.id} value={category.slug}>{getLocalizedField(category, 'name', locale)}</option>
        ))}
      </Select>
      <Select label={t('event')} defaultValue={current.eventCategory || ''} onChange={(event) => apply({ eventCategory: event.target.value || undefined })}>
        <option value="">{t('event')}</option>
        {eventCategories.map((category) => (
          <option key={category.id} value={category.slug}>{getLocalizedField(category, 'name', locale)}</option>
        ))}
      </Select>
      <Select label={t('availability')} defaultValue={current.availability || ''} onChange={(event) => apply({ availability: (event.target.value || undefined) as ProductFilters['availability'] })}>
        <option value="">{t('availability')}</option>
        <option value="available">{t('available')}</option>
        <option value="unavailable">{t('unavailable')}</option>
      </Select>
      <Input
        type="date"
        label={t('availableOn')}
        defaultValue={current.availableOn || ''}
        onChange={(event) => apply({ availableOn: event.target.value || undefined })}
      />
      <Select label={t('sort')} defaultValue={current.sort || 'newest'} onChange={(event) => apply({ sort: event.target.value as ProductFilters['sort'] })}>
        <option value="newest">{t('newest')}</option>
        <option value="popular">{t('popular')}</option>
        <option value="price_asc">{t('priceAsc')}</option>
        <option value="price_desc">{t('priceDesc')}</option>
      </Select>
    </form>
  );
}
