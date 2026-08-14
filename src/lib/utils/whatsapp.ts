import { siteConfig } from '@/config/site';

export function generateWhatsAppShareUrl(message: string, phone = siteConfig.whatsapp): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function generateOrderWhatsAppMessage(input: {
  orderNumber: string;
  customerName: string;
  status: string;
  locale?: 'ar' | 'en';
}): string {
  if (input.locale === 'en') {
    return `Hello Almudyaf, I have a question about order ${input.orderNumber} for ${input.customerName}. Current status: ${input.status}.`;
  }
  return `مرحباً المضياف، استفسار عن الطلب ${input.orderNumber} للعميل ${input.customerName}. الحالة الحالية: ${input.status}.`;
}
