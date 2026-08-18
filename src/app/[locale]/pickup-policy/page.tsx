import { renderPolicy } from '@/components/marketing/policy-content';

export default async function PickupPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  return renderPolicy(params, {
    titleAr: 'سياسة الاستلام',
    titleEn: 'Pickup policy',
    bodyAr: 'الاستلام من فرع المضياف فقط في الموعد المحجوز. إذا تأخّر الحضور قد يُعاد جدولة الموعد حسب التوفر.',
    bodyEn: 'Pickup is from the Almudyaf branch at the booked slot. Late arrivals may need rescheduling based on availability.',
  });
}
