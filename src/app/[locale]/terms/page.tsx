import { LegalPage } from '@/components/layout/legal-page';

export default function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  return <LegalPage params={params} titleKey="termsTitle" bodyKey="termsBody" />;
}
