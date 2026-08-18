import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export default async function NotFound() {
  const t = await getTranslations('errors');
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold mb-3">{t('notFound')}</h1>
      <p className="text-muted-foreground mb-6">{t('notFoundDesc')}</p>
      <Link href="/">
        <Button>{t('goHome')}</Button>
      </Link>
    </div>
  );
}
