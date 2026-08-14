import { LegalPage } from '@/components/layout/legal-page';

export default function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  return <LegalPage params={params} titleKey="privacyTitle" bodyKey="privacyBody" />;
}
