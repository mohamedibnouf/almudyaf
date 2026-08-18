'use client';

import { NextIntlClientProvider, IntlErrorCode } from 'next-intl';
import type { AbstractIntlMessages, IntlError } from 'next-intl';

export function IntlClientProvider({
  locale,
  messages,
  children,
}: {
  locale: string;
  messages: AbstractIntlMessages;
  children: React.ReactNode;
}) {
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      onError={(error: IntlError) => {
        if (error.code === IntlErrorCode.MISSING_MESSAGE) return;
        console.error(error);
      }}
      getMessageFallback={() => ''}
    >
      {children}
    </NextIntlClientProvider>
  );
}
