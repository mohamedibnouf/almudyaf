import { siteConfig } from '@/config/site';

export function generateWhatsAppShareUrl(message: string, phone = siteConfig.contact.whatsapp): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function generateOrderWhatsAppMessage(
  orderNumber: string,
  customerName: string,
  status: string,
  locale: 'ar' | 'en'
): string {
  if (locale === 'ar') {
    return `مرحباً المضياف، أود الاستفسار عن الطلب ${orderNumber} باسم ${customerName}. الحالة الحالية: ${status}`;
  }
  return `Hello Almudyaf, I would like to ask about order ${orderNumber} for ${customerName}. Current status: ${status}`;
}
