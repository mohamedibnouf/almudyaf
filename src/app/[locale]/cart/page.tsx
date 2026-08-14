import { setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { CartView } from '@/components/cart/cart-view';
import { listProducts } from '@/lib/services/product.service';

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await listProducts({});

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">{locale === 'ar' ? 'السلة' : 'Cart'}</h1>
        <CartView products={products} />
      </div>
    </MarketingShell>
  );
}
