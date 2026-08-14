import { z } from 'zod';

export const checkoutSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().min(8),
  customerEmail: z.string().email().optional().or(z.literal('')),
  pickupDate: z.string().min(8),
  pickupTime: z.string().min(4),
  pickupSlotId: z.string().uuid().optional().or(z.literal('')),
  returnDate: z.string().optional(),
  returnTime: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    productId: z.string().uuid(),
    itemType: z.enum(['rental', 'purchase']),
    quantity: z.number().int().min(1),
    rentalStartDate: z.string().optional(),
    rentalEndDate: z.string().optional(),
  })).min(1),
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().min(6),
  phone: z.string().min(8),
});

export const productAdminSchema = z.object({
  name_ar: z.string().min(2),
  name_en: z.string().min(2),
  slug: z.string().min(2),
  sku: z.string().min(2),
  description_ar: z.string().optional(),
  description_en: z.string().optional(),
  product_category_id: z.string().uuid().optional().nullable(),
  event_category_id: z.string().uuid().optional().nullable(),
  rental_enabled: z.boolean().optional(),
  purchase_enabled: z.boolean().optional(),
  rental_price: z.number().optional(),
  purchase_price: z.number().optional(),
  stock_quantity: z.number().int().min(0),
  is_featured: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;
