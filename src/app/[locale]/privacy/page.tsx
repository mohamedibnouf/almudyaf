import { renderPolicy } from '@/components/marketing/policy-content';

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  return renderPolicy(params, {
    titleAr: 'سياسة الخصوصية',
    titleEn: 'Privacy policy',
    bodyAr: 'نحتفظ ببيانات الطلب والتواصل لتجهيز الاستلام وخدمة العملاء، ولا نشاركها مع أطراف غير ضرورية.',
    bodyEn: 'We keep order and contact details to prepare pickup and customer service, and do not share them unnecessarily.',
  });
}
