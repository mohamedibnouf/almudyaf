import { setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminProducts, getReservations } from '@/lib/services/product.service';
import { availableQuantity } from '@/lib/commerce/availability';
import { getLocalizedField } from '@/lib/utils/locale';
import type { Locale } from '@/config/site';

export default async function AdminInventoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const [products, reservations] = await Promise.all([listAdminProducts(), getReservations()]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{locale === 'ar' ? 'المخزون' : 'Inventory'}</h1>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-muted-foreground border-b border-border">
            <tr>
              <th className="p-3 text-start">{locale === 'ar' ? 'المنتج' : 'Product'}</th>
              <th className="p-3">{locale === 'ar' ? 'الإجمالي' : 'Total'}</th>
              <th className="p-3">{locale === 'ar' ? 'متاح' : 'Available'}</th>
              <th className="p-3">{locale === 'ar' ? 'محجوز' : 'Reserved'}</th>
              <th className="p-3">{locale === 'ar' ? 'مؤجّر' : 'Rented'}</th>
              <th className="p-3">{locale === 'ar' ? 'تالف' : 'Damaged'}</th>
              <th className="p-3">{locale === 'ar' ? 'صيانة' : 'Maintenance'}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-border last:border-0">
                <td className="p-3">{getLocalizedField(product, 'name', locale as Locale)}</td>
                <td className="p-3 text-center">{product.stock_quantity}</td>
                <td className="p-3 text-center">{availableQuantity(product, reservations)}</td>
                <td className="p-3 text-center">{product.reserved_quantity}</td>
                <td className="p-3 text-center">{product.rented_quantity}</td>
                <td className="p-3 text-center">{product.damaged_quantity}</td>
                <td className="p-3 text-center">{product.maintenance_quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
