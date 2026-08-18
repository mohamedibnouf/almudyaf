import { renderPolicy } from '@/components/marketing/policy-content';

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  return renderPolicy(params, {
    titleAr: 'الشروط والأحكام',
    titleEn: 'Terms',
    bodyAr: 'باستخدام منصة المضياف فإنك توافق على طلب المستلزمات للتأجير أو الشراء واستلامها من الفرع في الموعد المحدد.',
    bodyEn: 'By using Almudyaf you agree to order supplies for rental or purchase and collect them from the branch at the scheduled time.',
  });
}
