import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminTemplates, listAdminCategories } from '@/lib/services/invitation.service';
import { TemplateAdmin } from '@/components/admin/template-admin';

export default async function AdminTemplatesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const [templates, categories] = await Promise.all([listAdminTemplates(), listAdminCategories()]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('templates')}</h1>
      <TemplateAdmin templates={templates} categories={categories} />
    </div>
  );
}
