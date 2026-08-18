import type { FulfillmentMethod } from '@/types/database';
import { siteConfig } from '@/config/site';

export function resolveDeliveryFee(subtotal: number, method: FulfillmentMethod): number {
  if (method !== 'delivery') return 0;
  const threshold = siteConfig.delivery.freeThresholdSar;
  if (threshold != null && subtotal >= threshold) return 0;
  return siteConfig.delivery.flatFeeSar;
}
