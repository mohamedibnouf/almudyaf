import { LegalPage } from '@/components/layout/legal-page';

export default function RentalPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  return <LegalPage params={params} titleKey="rentalTitle" bodyKey="rentalBody" />;
}
