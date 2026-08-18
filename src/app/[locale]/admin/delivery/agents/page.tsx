import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getOpsAgents } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty } from '@/components/ops/ops-empty';
import { Badge } from '@/components/ui/badge';

export default async function AdminDeliveryAgentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  let agents;
  try {
    agents = await getOpsAgents();
  } catch (error) {
    handleOpsPageError(error, locale);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('agents')}</h1>
      {agents.length === 0 ? (
        <OpsEmpty message={t('noAgents')} />
      ) : (
        agents.map((row) => (
          <div key={row.agent.id} className="ds-card-admin flex flex-wrap justify-between gap-3">
            <div>
              <p className="font-medium">{row.agent.full_name}</p>
              <p className="text-sm text-muted-foreground">{row.agent.phone}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <Badge tone={row.agent.status === 'active' ? 'success' : 'warning'}>{row.agent.status === 'active' ? t('active') : t('inactive')}</Badge>
              <span>{t('currentTasks')}: {row.current}</span>
              <span>{t('completed')}: {row.completed}</span>
              <span>{t('failed')}: {row.failed}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
