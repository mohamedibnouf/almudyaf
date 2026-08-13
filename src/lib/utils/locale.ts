import type { Locale } from '@/config/site';

export function getLocalizedField<T extends Record<string, unknown>>(
  item: T,
  field: string,
  locale: Locale
): string {
  const key = `${field}_${locale}` as keyof T;
  const fallbackKey = `${field}_ar` as keyof T;
  const value = item[key] ?? item[fallbackKey];
  return typeof value === 'string' ? value : '';
}

export function isRtl(locale: Locale): boolean {
  return locale === 'ar';
}

export function getDirection(locale: Locale): 'rtl' | 'ltr' {
  return isRtl(locale) ? 'rtl' : 'ltr';
}
