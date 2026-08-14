import { LegalPage } from '@/components/layout/legal-page';

export default function RefundPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  return <LegalPage params={params} titleKey="refundTitle" bodyKey="refundBody" />;
}
