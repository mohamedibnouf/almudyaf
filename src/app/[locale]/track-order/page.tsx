import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { TrackOrderForm } from '@/components/orders/track-order-form';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'ar' ? 'تتبع طلبك | المضياف' : 'Track your order | Almudyaf',
    description:
      locale === 'ar'
        ? 'أدخل رقم الطلب ورقم الجوال لمتابعة حالة طلبك.'
        : 'Enter your order number and mobile to follow your order status.',
  };
}

export default async function TrackOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const { locale } = await params;
  const { order } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations('orders');
  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-2">{t('track')}</h1>
          <p className="text-muted-foreground">{t('trackDesc')}</p>
        </div>
        <TrackOrderForm initialOrder={order} />
      </main>
      <Footer />
    </>
  );
}
