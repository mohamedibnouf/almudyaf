import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { siteConfig } from '@/config/site';

export default async function AdminSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  return (
    <div className="space-y-4 max-w-xl">
      <h1 className="text-2xl font-bold">{t('settings')}</h1>
      <div className="p-6 rounded-2xl border border-border bg-card space-y-2 text-sm">
        <p>{siteConfig.name.ar} / {siteConfig.name.en}</p>
        <p>{siteConfig.contact.phone}</p>
        <p>{siteConfig.contact.email}</p>
        <p>WhatsApp: {siteConfig.contact.whatsapp}</p>
        <p>{t('vat')}: {siteConfig.vatRate * 100}%</p>
      </div>
    </div>
  );
}
