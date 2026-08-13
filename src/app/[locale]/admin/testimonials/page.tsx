import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/guards';
import { listAdminTestimonials } from '@/lib/services/invitation.service';
import { TestimonialAdmin } from '@/components/admin/testimonial-admin';

export default async function AdminTestimonialsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations('admin');
  const items = await listAdminTestimonials();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">{t('testimonials')}</h1>
      <TestimonialAdmin items={items} />
    </div>
  );
}
