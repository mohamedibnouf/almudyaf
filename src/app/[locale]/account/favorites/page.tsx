import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { FavoritesGrid } from '@/components/account/favorites-grid';

export default async function AccountFavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('account.favorites')}</h1>
      <FavoritesGrid />
    </div>
  );
}
