import { setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { CheckoutForm } from '@/components/cart/checkout-form';
import { listProducts } from '@/lib/services/product.service';
import { listPickupSlots } from '@/lib/services/order.service';

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [products, slots] = await Promise.all([listProducts({}), listPickupSlots()]);

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-12 max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold">{locale === 'ar' ? 'إتمام الطلب' : 'Checkout'}</h1>
        <CheckoutForm products={products} slots={slots} />
      </div>
    </MarketingShell>
  );
}
