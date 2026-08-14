import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Tajawal } from 'next/font/google';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { CartProvider } from '@/components/cart/cart-provider';
import { DemoModeBadge } from '@/components/demo/demo-mode-badge';
import { routing } from '@/i18n/routing';
import { getDirection } from '@/lib/utils/locale';
import type { Locale } from '@/config/site';
import '../globals.css';

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '700', '800'],
  variable: '--font-tajawal',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Almudyaf | مستلزمات المناسبات والحفلات',
    template: '%s | Almudyaf',
  },
  description: 'استأجر واشترِ مستلزمات المناسبات والحفلات من المضيّاف بسهولة، واختر موعد الاستلام وتابع طلبك حتى يصبح جاهزاً.',
  openGraph: {
    type: 'website',
    siteName: 'Almudyaf',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as Locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = getDirection(locale as Locale);

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body className={`${tajawal.variable} font-sans antialiased`}>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <CartProvider>
              {children}
              <DemoModeBadge />
              <Toaster position="top-center" richColors />
            </CartProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
