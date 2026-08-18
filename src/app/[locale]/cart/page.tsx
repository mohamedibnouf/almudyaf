import { setRequestLocale } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { CartView } from '@/components/cart/cart-view';

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <SiteHeader />
      <main className="container mx-auto px-4 py-12 pb-28 md:pb-12">
        <CartView />
      </main>
      <Footer />
    </>
  );
}
