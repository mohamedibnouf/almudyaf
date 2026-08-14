import { LegalPage } from '@/components/layout/legal-page';

export default function PickupPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  return <LegalPage params={params} titleKey="pickupTitle" bodyKey="pickupBody" />;
}
