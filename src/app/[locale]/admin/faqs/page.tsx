import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminFaqs } from '@/lib/services/invitation.service';
import { FaqAdmin } from '@/components/admin/faq-admin';

export default async function AdminFaqsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const items = await listAdminFaqs();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('faqs')}</h1>
      <FaqAdmin items={items} />
    </div>
  );
}
