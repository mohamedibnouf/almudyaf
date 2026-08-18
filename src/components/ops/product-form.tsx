'use client';

import { useMemo, useState } from 'react';
import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveOpsProduct, uploadOpsProductImage, removeOpsProductImage } from '@/lib/actions/ops-actions';
import type { EventCategory, OfferingType, Product, ProductCategory } from '@/types/database';

const DEFAULT_VISUAL = { background: '#F5EFE3', accent: '#C9A24A', icon: 'package' };

export function ProductForm({
  product,
  categories,
  events,
  canEditCatalog,
  canEditStock,
}: {
  product: Product | null;
  categories: ProductCategory[];
  events: EventCategory[];
  canEditCatalog: boolean;
  canEditStock: boolean;
}) {
  const t = useTranslations('admin');
  const te = useTranslations('errors');
  const router = useRouter();
  const [offering, setOffering] = useState<OfferingType>(product?.offering_type ?? 'sale');
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [loading, setLoading] = useState(false);

  const stockOnly = canEditStock && !canEditCatalog;
  const id = useMemo(() => product?.id || crypto.randomUUID(), [product?.id]);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    const next: Product = {
      id,
      sku: String(formData.get('sku') || product?.sku || `SKU-${id.slice(0, 8)}`),
      name_ar: String(formData.get('name_ar') || product?.name_ar || ''),
      name_en: String(formData.get('name_en') || product?.name_en || ''),
      slug: String(formData.get('slug') || product?.slug || id),
      description_ar: String(formData.get('description_ar') || product?.description_ar || ''),
      description_en: String(formData.get('description_en') || product?.description_en || ''),
      specs_ar: String(formData.get('specs_ar') || '') || null,
      specs_en: String(formData.get('specs_en') || '') || null,
      product_category_id: String(formData.get('product_category_id') || product?.product_category_id || categories[0]?.id || ''),
      event_category_id: String(formData.get('event_category_id') || '') || null,
      images,
      visual: product?.visual || DEFAULT_VISUAL,
      offering_type: offering,
      rental_enabled: offering === 'rental',
      purchase_enabled: offering === 'sale',
      rental_price: offering === 'rental' ? Number(formData.get('rental_price') || 0) : null,
      purchase_price: offering === 'sale' ? Number(formData.get('purchase_price') || 0) : null,
      rental_price_unit: 'piece',
      rental_period_type: 'day',
      minimum_rental_quantity: 1,
      stock_quantity: Number(formData.get('stock_quantity') || product?.stock_quantity || 0),
      damaged_quantity: Number(formData.get('damaged_quantity') || product?.damaged_quantity || 0),
      maintenance_quantity: Number(formData.get('maintenance_quantity') || product?.maintenance_quantity || 0),
      is_featured: formData.get('is_featured') === 'on',
      is_new: formData.get('is_new') === 'on',
      is_popular: false,
      is_active: formData.get('is_active') === 'on',
      rating: product?.rating ?? null,
      created_at: product?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const result = await saveOpsProduct(next);
    setLoading(false);
    if ('error' in result && result.error) {
      toast.error(te(result.error as never) || te('unexpected'));
      return;
    }
    toast.success(t('saved'));
    router.push('/admin/products');
    router.refresh();
  }

  async function onUpload(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file || !product?.id) return;
    const data = new FormData();
    data.set('file', file);
    const result = await uploadOpsProductImage(product.id, data);
    if ('error' in result && result.error) {
      toast.error(te('unexpected'));
      return;
    }
    if ('url' in result && result.url) setImages((current) => [...current, result.url]);
  }

  async function onRemove(url: string) {
    if (!product?.id) return;
    const result = await removeOpsProductImage(product.id, url);
    if ('error' in result && result.error) return;
    setImages((current) => current.filter((item) => item !== url));
  }

  return (
    <form action={onSubmit} className="space-y-5 max-w-3xl">
      {!stockOnly && (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            <Input id="name_ar" name="name_ar" label={t('nameAr')} defaultValue={product?.name_ar} required />
            <Input id="name_en" name="name_en" label={t('nameEn')} defaultValue={product?.name_en} required />
            <Input id="slug" name="slug" label={t('slug')} defaultValue={product?.slug} required />
            <Input id="sku" name="sku" label={t('sku')} defaultValue={product?.sku} />
          </div>
          <label className="block text-sm font-medium">{t('shortDescription')}
            <textarea name="specs_ar" className="mt-1 w-full min-h-20 rounded-xl border border-border bg-card p-3" defaultValue={product?.specs_ar ?? ''} />
          </label>
          <label className="block text-sm font-medium">{t('description')}
            <textarea name="description_ar" className="mt-1 w-full min-h-28 rounded-xl border border-border bg-card p-3" defaultValue={product?.description_ar} />
          </label>
          <textarea name="description_en" className="hidden" defaultValue={product?.description_en} />
          <div className="grid md:grid-cols-2 gap-4">
            <label className="text-sm font-medium">{t('category')}
              <select name="product_category_id" className="mt-1 w-full h-11 rounded-xl border border-border bg-card px-3" defaultValue={product?.product_category_id}>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name_ar}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">{t('occasion')}
              <select name="event_category_id" className="mt-1 w-full h-11 rounded-xl border border-border bg-card px-3" defaultValue={product?.event_category_id ?? ''}>
                <option value="">{t('none')}</option>
                {events.map((category) => (
                  <option key={category.id} value={category.id}>{category.name_ar}</option>
                ))}
              </select>
            </label>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{t('channel')}</legend>
            <label className="inline-flex items-center gap-2 min-h-11 me-4">
              <input type="radio" checked={offering === 'sale'} onChange={() => setOffering('sale')} />
              {t('sale')}
            </label>
            <label className="inline-flex items-center gap-2 min-h-11">
              <input type="radio" checked={offering === 'rental'} onChange={() => setOffering('rental')} />
              {t('rental')}
            </label>
          </fieldset>
          {offering === 'sale' ? (
            <Input id="purchase_price" name="purchase_price" type="number" min="0" step="0.01" label={t('salePrice')} defaultValue={product?.purchase_price ?? 0} />
          ) : (
            <Input id="rental_price" name="rental_price" type="number" min="0" step="0.01" label={t('rentalPrice')} defaultValue={product?.rental_price ?? 0} />
          )}
          <label className="inline-flex items-center gap-2 min-h-11">
            <input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} />
            {t('active')}
          </label>
          <label className="inline-flex items-center gap-2 min-h-11">
            <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured} />
            {t('featured')}
          </label>
        </>
      )}
      <div className="grid md:grid-cols-3 gap-4">
        <Input id="stock_quantity" name="stock_quantity" type="number" min="0" label={t('stock')} defaultValue={product?.stock_quantity ?? 0} />
        <Input id="damaged_quantity" name="damaged_quantity" type="number" min="0" label={t('damaged')} defaultValue={product?.damaged_quantity ?? 0} />
        <Input id="maintenance_quantity" name="maintenance_quantity" type="number" min="0" label={t('maintenance')} defaultValue={product?.maintenance_quantity ?? 0} />
      </div>
      {canEditCatalog && product?.id && (
        <div className="space-y-3">
          <p className="text-sm font-medium">{t('images')}</p>
          <div className="flex flex-wrap gap-3">
            {images.map((url) => (
              <div key={url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="w-20 h-20 object-cover rounded-xl border border-border" />
                <button type="button" className="absolute -top-2 -end-2 bg-error text-white rounded-full w-6 h-6" onClick={() => onRemove(url)} aria-label={t('delete')}>×</button>
              </div>
            ))}
          </div>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => onUpload(event.target.files)} />
        </div>
      )}
      <Button type="submit" loading={loading}>{t('save')}</Button>
    </form>
  );
}
