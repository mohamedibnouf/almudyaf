import { setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { EventCategoryCard } from '@/components/marketing/event-category-card';
import { SectionHeader } from '@/components/ui/section-header';
import { getEventCategories, getProductCategories } from '@/lib/services/content.service';
import { Link } from '@/i18n/routing';
import { getLocalizedField } from '@/lib/utils/locale';
import type { Locale } from '@/config/site';
import { LucideIconView } from '@/lib/utils/icons';

export default async function CategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [eventCategories, productCategories] = await Promise.all([
    getEventCategories(),
    getProductCategories(),
  ]);

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-16 space-y-16">
        <section>
          <SectionHeader
            title={locale === 'ar' ? 'تصنيفات المناسبات' : 'Occasion categories'}
            subtitle={locale === 'ar' ? 'اختر نوع مناسبتك ثم تصفح التجهيزات المناسبة.' : 'Choose the occasion, then browse matching supplies.'}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {eventCategories.map((category, index) => (
              <EventCategoryCard key={category.id} category={category} locale={locale as Locale} index={index} />
            ))}
          </div>
        </section>
        <section>
          <SectionHeader
            title={locale === 'ar' ? 'تصنيفات المنتجات' : 'Product categories'}
            subtitle={locale === 'ar' ? 'كراسي، طاولات، ضيافة، إضاءة والمزيد.' : 'Chairs, tables, hospitality, lighting and more.'}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {productCategories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="rounded-3xl border border-border bg-card p-5 hover:border-gold/40 transition-colors"
              >
                <LucideIconView name={category.icon} className="w-6 h-6 text-gold mb-3" />
                <p className="font-semibold">{getLocalizedField(category, 'name', locale as Locale)}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MarketingShell>
  );
}
