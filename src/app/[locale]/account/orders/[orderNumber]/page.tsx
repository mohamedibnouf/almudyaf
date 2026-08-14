import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { requireProfile } from '@/lib/auth/guards';
import { getOrderByNumber, getOrderHistory } from '@/lib/services/order.service';
import { OrderTimeline } from '@/components/orders/order-timeline';
import { formatSar } from '@/lib/commerce/pricing';
import { siteConfig } from '@/config/site';
import { generateWhatsAppShareUrl } from '@/lib/utils/whatsapp';

export default async function AccountOrderDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale, orderNumber } = await params;
  setRequestLocale(locale);
  await requireProfile(locale);
  const order = await getOrderByNumber(orderNumber);
  if (!order) notFound();
  const history = await getOrderHistory(order.id);
  const wa = generateWhatsAppShareUrl(`طلب ${order.order_number} — ${order.customer_name} — ${order.status}`)
    .replace('wa.me/?', `wa.me/${siteConfig.whatsapp}?`);

  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">{order.order_number}</h1>
        <p className="text-muted-foreground mb-6">{order.customer_name} · {order.customer_phone}</p>
        <div className="rounded-2xl border border-border bg-card divide-y divide-border mb-6">
          {order.order_items?.map((item) => (
            <div key={item.id} className="p-4 flex justify-between text-sm">
              <div>
                <p className="font-medium">{item.products ? (locale === 'ar' ? item.products.name_ar : item.products.name_en) : item.product_id}</p>
                <p className="text-xs text-muted-foreground">{item.item_type} · ×{item.quantity}</p>
              </div>
              <span>{formatSar(item.subtotal, locale)}</span>
            </div>
          ))}
        </div>
        <p className="font-semibold mb-6">{formatSar(order.total, locale)}</p>
        <a href={wa} className="text-gold text-sm">{locale === 'ar' ? 'تواصل معنا عبر واتساب' : 'WhatsApp'}</a>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <OrderTimeline status={order.status} orderType={order.order_type} />
        {history.length > 0 && (
          <ul className="mt-6 text-xs text-muted-foreground space-y-2">
            {history.map((item) => (
              <li key={item.id}>{item.status} · {item.note}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
