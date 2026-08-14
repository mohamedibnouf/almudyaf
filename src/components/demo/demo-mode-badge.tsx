import { getTranslations } from 'next-intl/server';
import { appConfig } from '@/lib/config/app-config';

export async function DemoModeBadge() {
  if (!appConfig.isDemoMode) return null;

  const t = await getTranslations('demo');

  return (
    <div className="fixed bottom-4 start-4 z-[60] pointer-events-none">
      <div className="pointer-events-none inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-card/90 px-2.5 py-1 shadow-sm shadow-gold/10 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
        <span className="hidden sm:inline text-[11px] font-medium tracking-wide text-gold">
          {t('badge')}
        </span>
        <span className="sm:hidden text-[10px] font-medium text-gold">
          {t('badgeShort')}
        </span>
      </div>
    </div>
  );
}
