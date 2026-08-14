import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';

export function LegalDocument({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <MarketingShell>
      <div className="container mx-auto px-4 max-w-3xl py-16">
        <h1 className="text-4xl font-bold mb-6">{title}</h1>
        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{body}</p>
      </div>
    </MarketingShell>
  );
}

export async function LegalPage({
  params,
  titleKey,
  bodyKey,
}: {
  params: Promise<{ locale: string }>;
  titleKey: 'termsTitle' | 'privacyTitle' | 'rentalTitle' | 'refundTitle' | 'pickupTitle';
  bodyKey: 'termsBody' | 'privacyBody' | 'rentalBody' | 'refundBody' | 'pickupBody';
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('legal');
  return <LegalDocument title={t(titleKey)} body={t(bodyKey)} />;
}
