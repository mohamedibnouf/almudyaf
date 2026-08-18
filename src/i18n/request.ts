import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';
import ar from '../../messages/ar.json';
import en from '../../messages/en.json';

type Messages = Record<string, unknown>;

function lookup(messages: Messages, parts: string[]): string | undefined {
  let current: unknown = messages;
  for (const part of parts) {
    if (!current || typeof current !== 'object') return undefined;
    current = (current as Messages)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as 'ar' | 'en')) {
    locale = routing.defaultLocale;
  }

  const bundled = locale === 'en' ? en : ar;

  return {
    locale,
    messages: bundled,
    onError() {
      // Never surface missing-message errors as raw keys in the UI.
    },
    getMessageFallback({ namespace, key }) {
      const parts = [...(namespace ? namespace.split('.') : []), ...key.split('.')];
      return lookup(bundled as Messages, parts) || lookup(bundled as Messages, key.split('.')) || '';
    },
  };
});
