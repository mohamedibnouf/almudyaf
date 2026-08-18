import { renderPolicy } from '@/components/marketing/policy-content';

export default async function RentalPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  return renderPolicy(params, {
    titleAr: 'سياسة التأجير',
    titleEn: 'Rental policy',
    bodyAr: 'تُحسب فترة التأجير من تاريخ الاستلام إلى تاريخ الإرجاع. يجب إعادة المنتجات بحالة سليمة. التأخير أو التلف يُسجّل وقد تُطبّق رسوم لاحقاً وفق تقييم الإدارة.',
    bodyEn: 'The rental period runs from pickup to return. Items must be returned in good condition. Late or damaged returns are recorded and may incur fees after admin review.',
  });
}
