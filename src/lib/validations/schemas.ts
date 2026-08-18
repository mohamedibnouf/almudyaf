import { z } from 'zod';
import { rentalDatesAreValid } from '@/lib/domain/cart/rules';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'passwordMatch',
  path: ['confirmPassword'],
});

export const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(3),
  message: z.string().min(10),
});

export const profileSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
});

export const cartLineSchema = z.object({
  productId: z.string().min(1),
  itemType: z.enum(['rental', 'sale', 'purchase']),
  quantity: z.number().int().min(1),
  rentalStartDate: z.string().optional(),
  rentalEndDate: z.string().optional(),
}).transform((data) => ({
  ...data,
  itemType: data.itemType === 'purchase' ? 'sale' as const : data.itemType,
})).superRefine((data, ctx) => {
  if (data.itemType === 'rental') {
    if (!data.rentalStartDate || !data.rentalEndDate) {
      ctx.addIssue({ code: 'custom', message: 'rentalDatesRequired' });
      return;
    }
    if (!rentalDatesAreValid(data.rentalStartDate, data.rentalEndDate)) {
      ctx.addIssue({ code: 'custom', message: 'invalidRentalDates' });
    }
  }
});

export const checkoutSchema = z.object({
  order_type: z.enum(['sale', 'rental']),
  fulfillment_method: z.enum(['delivery', 'pickup']),
  customer_name: z.string().min(2),
  customer_phone: z.string().min(8),
  customer_email: z.string().email().optional().or(z.literal('')),
  branch_id: z.string().optional(),
  pickup_slot_id: z.string().optional(),
  pickup_date: z.string().optional(),
  pickup_time: z.string().optional(),
  delivery_address_id: z.string().optional(),
  return_date: z.string().optional(),
  notes: z.string().optional(),
  client_request_id: z.uuid().optional(),
  items: z.array(cartLineSchema).min(1),
}).superRefine((data, ctx) => {
  if (data.fulfillment_method === 'pickup') {
    if (!data.branch_id) ctx.addIssue({ code: 'custom', message: 'pickupRequiresBranch', path: ['branch_id'] });
    if (!data.pickup_slot_id) ctx.addIssue({ code: 'custom', message: 'pickupSlotUnavailable', path: ['pickup_slot_id'] });
  }
  if (data.fulfillment_method === 'delivery' && !data.delivery_address_id) {
    ctx.addIssue({ code: 'custom', message: 'deliveryRequiresAddress', path: ['delivery_address_id'] });
  }
});

export const addressSchema = z.object({
  label: z.string().optional(),
  city: z.string().min(1),
  district: z.string().optional(),
  street: z.string().min(1),
  buildingNumber: z.string().optional(),
  additionalInformation: z.string().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

export const trackOrderSchema = z.object({
  order_number: z.string().min(6),
  phone: z.string().min(8),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type CartLineInput = z.infer<typeof cartLineSchema>;
export const createOrderInputSchema = z.object({
  orderType: z.enum(['sale', 'rental']),
  fulfillmentMethod: z.enum(['delivery', 'pickup']),
  branchId: z.string().optional(),
  deliveryAddressId: z.string().optional(),
  pickupSlotId: z.string().optional(),
  pickupDate: z.string().optional(),
  pickupTime: z.string().optional(),
  returnDate: z.string().optional(),
  notes: z.string().optional(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(8),
  customerEmail: z.string().email().optional().or(z.literal('')),
  customerId: z.string().optional(),
  clientRequestId: z.uuid().optional(),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1),
    rentalStartDate: z.string().optional(),
    rentalEndDate: z.string().optional(),
  })).min(1),
}).superRefine((data, ctx) => {
  if (data.fulfillmentMethod === 'pickup') {
    if (!data.branchId) ctx.addIssue({ code: 'custom', message: 'pickupRequiresBranch', path: ['branchId'] });
    if (!data.pickupSlotId) ctx.addIssue({ code: 'custom', message: 'pickupSlotUnavailable', path: ['pickupSlotId'] });
  }
  if (data.fulfillmentMethod === 'delivery' && !data.deliveryAddressId) {
    ctx.addIssue({ code: 'custom', message: 'deliveryRequiresAddress', path: ['deliveryAddressId'] });
  }
  if (data.orderType === 'rental') {
    data.items.forEach((item, index) => {
      if (!item.rentalStartDate || !item.rentalEndDate || !rentalDatesAreValid(item.rentalStartDate, item.rentalEndDate)) {
        ctx.addIssue({ code: 'custom', message: 'invalidRentalDates', path: ['items', index] });
      }
    });
  }
});

export const updatePasswordSchema = z.object({
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'passwordMatch',
  path: ['confirmPassword'],
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
