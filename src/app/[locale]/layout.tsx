import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Tajawal } from 'next/font/google';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { CartProvider } from '@/components/providers/cart-provider';
import { IntlClientProvider } from '@/components/providers/intl-client-provider';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { routing } from '@/i18n/routing';
import { getDirection } from '@/lib/utils/locale';
import type { Locale } from '@/config/site';
import { siteConfig } from '@/config/site';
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

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const metadataBase = new URL(siteConfig.url);
  if (locale === 'ar') {
    return {
      metadataBase,
      title: 'المضياف | مستلزمات المناسبات شراء وتأجير',
      description: 'المضياف يوفر مستلزمات المناسبات والحفلات للشراء والتأجير، مع إمكانية التوصيل أو الاستلام من المعرض.',
      openGraph: {
        title: 'المضياف | مستلزمات المناسبات شراء وتأجير',
        description: 'المضياف يوفر مستلزمات المناسبات والحفلات للشراء والتأجير، مع إمكانية التوصيل أو الاستلام من المعرض.',
        locale: 'ar_SA',
        siteName: 'المضياف',
        type: 'website',
      },
    };
  }
  return {
    metadataBase,
    title: 'Almudyaf | Event supplies to buy and rent',
    description: 'Buy or rent event supplies from Almudyaf, with delivery to your location or showroom pickup.',
    openGraph: {
      title: 'Almudyaf | Event supplies to buy and rent',
      description: 'Buy or rent event supplies from Almudyaf, with delivery to your location or showroom pickup.',
      locale: 'en_US',
      siteName: 'Almudyaf',
      type: 'website',
    },
  };
}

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
        <IntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider>
            <CartProvider>
              {children}
              <MobileBottomNav />
              <Toaster position="top-center" richColors />
            </CartProvider>
          </ThemeProvider>
        </IntlClientProvider>
      </body>
    </html>
  );
}
