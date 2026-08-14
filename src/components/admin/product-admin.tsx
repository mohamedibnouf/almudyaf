'use client';

import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { adminDeleteProduct, adminUpsertProduct } from '@/lib/actions/admin';
import type { Product } from '@/types/database';
import { toast } from 'sonner';

export function ProductAdmin({ products }: { products: Product[] }) {
  const router = useRouter();

  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-8">
      <form
        action={async (formData) => {
          const result = await adminUpsertProduct(formData);
          if (result.error) toast.error(result.error);
          else {
            toast.success('OK');
            router.refresh();
          }
        }}
        className="rounded-2xl border border-border bg-card p-5 space-y-3"
      >
        <Input name="name_ar" label="الاسم عربي" required />
        <Input name="name_en" label="English name" required />
        <Input name="slug" label="slug" required dir="ltr" />
        <Input name="sku" label="SKU" required dir="ltr" />
        <Textarea name="description_ar" label="وصف عربي" />
        <Textarea name="description_en" label="English description" />
        <Input name="rental_price" type="number" label="سعر التأجير" />
        <Input name="purchase_price" type="number" label="سعر الشراء" />
        <Input name="stock_quantity" type="number" label="المخزون" defaultValue="0" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="rental_enabled" value="true" defaultChecked /> تأجير
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="purchase_enabled" value="true" /> شراء
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_featured" value="true" /> مميز
        </label>
        <input type="hidden" name="is_active" value="true" />
        <Button type="submit">Save</Button>
      </form>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {products.map((product) => (
          <div key={product.id} className="p-4 flex justify-between gap-3">
            <div>
              <p className="font-medium">{product.name_ar}</p>
              <p className="text-xs text-muted-foreground">{product.sku}</p>
            </div>
            <button
              type="button"
              className="text-error text-sm"
              onClick={async () => {
                await adminDeleteProduct(product.id);
                router.refresh();
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
