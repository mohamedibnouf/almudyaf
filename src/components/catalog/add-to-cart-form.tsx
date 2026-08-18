'use client';

import type { Product } from '@/types/database';
import { SaleAddToCart } from '@/components/catalog/sale-add-to-cart';
import { RentalAddToCart } from '@/components/catalog/rental-add-to-cart';

export function AddToCartForm({ product, available }: { product: Product; available: number }) {
  if (product.offering_type === 'rental') return <RentalAddToCart product={product} />;
  return <SaleAddToCart product={product} available={available} />;
}
