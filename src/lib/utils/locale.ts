import type { Locale } from '@/config/site';

type LocalizedValue = string | null | undefined;

type LocalizedPair<Field extends string> = {
  [K in `${Field}_${Locale}`]?: LocalizedValue;
};

export function getLocalizedField<Field extends string>(
  item: LocalizedPair<Field>,
  field: Field,
  locale: Locale
): string {
  const localizedKey = `${field}_${locale}` as const;
  const fallbackKey = `${field}_ar` as const;
  const value = item[localizedKey] ?? item[fallbackKey];
  return typeof value === 'string' ? value : '';
}

export function isRtl(locale: Locale): boolean {
  return locale === 'ar';
}

export function getDirection(locale: Locale): 'rtl' | 'ltr' {
  return isRtl(locale) ? 'rtl' : 'ltr';
}
