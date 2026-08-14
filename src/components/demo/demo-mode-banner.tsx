import { getTranslations } from 'next-intl/server';
import { appConfig } from '@/lib/config/app-config';

export async function DemoModeBanner({ variant }: { variant: 'dashboard' | 'admin' }) {
  if (!appConfig.isDemoMode) return null;

  const t = await getTranslations('demo');

  return (
    <div className="mb-6 rounded-2xl border border-gold/25 bg-gold/5 px-4 py-3">
      <p className="text-sm font-medium text-gold">{t('badge')}</p>
      <p className="text-sm text-muted-foreground mt-0.5">
        {variant === 'admin' ? t('adminNotice') : t('dashboardNotice')}
      </p>
    </div>
  );
}
