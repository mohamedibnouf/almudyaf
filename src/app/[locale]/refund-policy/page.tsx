import { renderPolicy } from '@/components/marketing/policy-content';

export default async function RefundPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  return renderPolicy(params, {
    titleAr: 'سياسة الاسترجاع',
    titleEn: 'Refund policy',
    bodyAr: 'طلبات الشراء يمكن مراجعتها قبل التجهيز. بعد الاستلام تخضع الإرجاعات لتقييم الحالة والمخزون.',
    bodyEn: 'Purchase orders can be reviewed before preparation. After pickup, returns depend on condition and inventory checks.',
  });
}
