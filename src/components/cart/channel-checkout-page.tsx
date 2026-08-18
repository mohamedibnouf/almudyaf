import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { CheckoutForm } from '@/components/cart/checkout-form';
import { getProfile } from '@/lib/auth/session';
import type { OfferingType } from '@/types/database';

export async function generateCheckoutMetadata(locale: string, channel: OfferingType): Promise<Metadata> {
  if (channel === 'sale') {
    return {
      title: locale === 'ar' ? 'إتمام طلب الشراء | المضياف' : 'Sale checkout | Almudyaf',
      description:
        locale === 'ar'
          ? 'راجع طلب الشراء واختر التوصيل أو الاستلام من المعرض.'
          : 'Review your purchase and choose delivery or showroom pickup.',
    };
  }
  return {
    title: locale === 'ar' ? 'إتمام طلب التأجير | المضياف' : 'Rental checkout | Almudyaf',
    description:
      locale === 'ar'
        ? 'راجع طلب التأجير وتواريخ المناسبة، ثم اختر التوصيل أو الاستلام.'
        : 'Review your rental, event dates, and choose delivery or pickup.',
  };
}

export default async function ChannelCheckoutPage({
  params,
  channel,
}: {
  params: Promise<{ locale: string }>;
  channel: OfferingType;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('checkout');
  const profile = await getProfile();
  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-12 pb-28">
        <h1 className="text-3xl font-bold mb-8">
          {channel === 'sale' ? t('saleTitle') : t('rentalTitle')}
        </h1>
        <CheckoutForm
          channel={channel}
          loggedIn={Boolean(profile)}
          customerName={profile?.full_name || ''}
          customerPhone={profile?.phone || ''}
          customerEmail={profile?.email || ''}
        />
      </main>
      <Footer />
    </>
  );
}
