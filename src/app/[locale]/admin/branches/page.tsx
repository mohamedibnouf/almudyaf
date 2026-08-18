import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getOpsBranches } from '@/lib/services/ops.service';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty } from '@/components/ops/ops-empty';
import { saveOpsBranch } from '@/lib/actions/ops-actions';
import { getDomainActor } from '@/lib/domain/context';
import { canManageBranches } from '@/lib/domain/authz';

export default async function AdminBranchesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  let branches;
  try {
    branches = await getOpsBranches();
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const canEdit = canManageBranches(await getDomainActor());

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('branches')}</h1>
      {branches.length === 0 ? (
        <OpsEmpty message={t('emptyBranches')} />
      ) : (
        <div className="space-y-3">
          {branches.map((branch) => (
            <form key={branch.id} action={async (formData) => { await saveOpsBranch(formData); }} className="ds-card-admin grid md:grid-cols-2 gap-3">
              <input type="hidden" name="id" value={branch.id} />
              <input name="name_ar" defaultValue={branch.name_ar} className="h-11 rounded-xl border border-border px-3" />
              <input name="name_en" defaultValue={branch.name_en ?? ''} className="h-11 rounded-xl border border-border px-3" />
              <input name="address_ar" defaultValue={branch.address_ar ?? ''} className="h-11 rounded-xl border border-border px-3 md:col-span-2" />
              <input name="city_ar" defaultValue={branch.city_ar ?? ''} className="h-11 rounded-xl border border-border px-3" />
              <input name="opening_hours" defaultValue={typeof branch.working_hours?.hours === 'string' ? String(branch.working_hours.hours) : ''} className="h-11 rounded-xl border border-border px-3" />
              <input name="latitude" defaultValue={branch.latitude ?? ''} className="h-11 rounded-xl border border-border px-3" />
              <input name="longitude" defaultValue={branch.longitude ?? ''} className="h-11 rounded-xl border border-border px-3" />
              <label className="inline-flex items-center gap-2 min-h-11">
                <input type="checkbox" name="is_active" defaultChecked={branch.is_active} />
                {t('active')}
              </label>
              {canEdit && <button type="submit" className="h-11 rounded-xl bg-gold text-charcoal">{t('save')}</button>}
            </form>
          ))}
        </div>
      )}
      {canEdit && (
        <form action={async (formData) => { await saveOpsBranch(formData); }} className="ds-card-admin grid md:grid-cols-2 gap-3">
          <h2 className="md:col-span-2 font-semibold">{t('newBranch')}</h2>
          <input name="name_ar" required placeholder={t('nameAr')} className="h-11 rounded-xl border border-border px-3" />
          <input name="name_en" placeholder={t('nameEn')} className="h-11 rounded-xl border border-border px-3" />
          <input name="address_ar" placeholder={t('address')} className="h-11 rounded-xl border border-border px-3 md:col-span-2" />
          <input name="city_ar" placeholder={t('city')} className="h-11 rounded-xl border border-border px-3" />
          <input name="opening_hours" placeholder={t('openingHours')} className="h-11 rounded-xl border border-border px-3" />
          <input name="latitude" placeholder={t('latitude')} className="h-11 rounded-xl border border-border px-3" />
          <input name="longitude" placeholder={t('longitude')} className="h-11 rounded-xl border border-border px-3" />
          <label className="inline-flex items-center gap-2 min-h-11">
            <input type="checkbox" name="is_active" defaultChecked />
            {t('active')}
          </label>
          <button type="submit" className="h-11 rounded-xl bg-gold text-charcoal">{t('save')}</button>
        </form>
      )}
    </div>
  );
}
