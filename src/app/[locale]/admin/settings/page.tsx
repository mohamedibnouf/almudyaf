import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { getSiteSettings } from '@/lib/services/content.service';
import { SettingsAdmin } from '@/components/admin/settings-admin';

export default async function AdminSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const settings = await getSiteSettings();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('settings')}</h1>
      <SettingsAdmin settings={settings} />
    </div>
  );
}
