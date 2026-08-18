import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { getOpsPickupSlots } from '@/lib/services/ops.service';
import { firstParam } from '@/lib/ops/query';
import { handleOpsPageError } from '@/lib/ops/errors';
import { OpsEmpty } from '@/components/ops/ops-empty';
import { saveOpsPickupSlot } from '@/lib/actions/ops-actions';
import { getDomainActor } from '@/lib/domain/context';
import { canManageBranches } from '@/lib/domain/authz';

export default async function AdminPickupSlotsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations('admin');
  const branchId = firstParam(query.branch);
  let data;
  try {
    data = await getOpsPickupSlots(branchId);
  } catch (error) {
    handleOpsPageError(error, locale);
  }
  const canEdit = canManageBranches(await getDomainActor());

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('pickup')}</h1>
      <form className="flex flex-wrap gap-3">
        <select name="branch" defaultValue={branchId || ''} className="h-11 rounded-xl border border-border px-3">
          <option value="">{t('branches')}</option>
          {data.branches.map((branch) => (
            <option key={branch.id} value={branch.id}>{locale === 'ar' ? branch.name_ar : branch.name_en || branch.name_ar}</option>
          ))}
        </select>
        <button type="submit" className="h-11 px-4 rounded-xl bg-gold text-charcoal">{t('apply')}</button>
      </form>
      {data.usage.length === 0 ? (
        <OpsEmpty message={t('emptySlots')} />
      ) : (
        data.usage.map(({ slot, usage }) => (
          <form key={slot.id} action={async (formData) => { await saveOpsPickupSlot(formData); }} className="ds-card-admin flex flex-wrap justify-between gap-3 items-end">
            <input type="hidden" name="id" value={slot.id} />
            <input type="hidden" name="branch_id" value={slot.branch_id} />
            <input name="date" type="date" defaultValue={slot.date} className="h-11 rounded-xl border border-border px-3" />
            <input name="start_time" defaultValue={slot.start_time} className="h-11 rounded-xl border border-border px-3" />
            <input name="end_time" defaultValue={slot.end_time} className="h-11 rounded-xl border border-border px-3" />
            <input name="max_orders" type="number" defaultValue={slot.max_orders} className="h-11 w-24 rounded-xl border border-border px-3" />
            <span className="text-sm text-muted-foreground">{usage}/{slot.max_orders}</span>
            <label className="inline-flex items-center gap-2 min-h-11">
              <input type="checkbox" name="is_active" defaultChecked={slot.is_active} />
              {t('active')}
            </label>
            {canEdit && <button type="submit" className="h-11 px-4 rounded-xl bg-gold text-charcoal">{t('save')}</button>}
          </form>
        ))
      )}
      {canEdit && (
        <form action={async (formData) => { await saveOpsPickupSlot(formData); }} className="ds-card-admin grid md:grid-cols-3 gap-3">
          <select name="branch_id" required className="h-11 rounded-xl border border-border px-3">
            {data.branches.map((branch) => (
              <option key={branch.id} value={branch.id}>{locale === 'ar' ? branch.name_ar : branch.name_en || branch.name_ar}</option>
            ))}
          </select>
          <input name="date" type="date" required className="h-11 rounded-xl border border-border px-3" />
          <input name="start_time" required placeholder="09:00" className="h-11 rounded-xl border border-border px-3" />
          <input name="end_time" required placeholder="12:00" className="h-11 rounded-xl border border-border px-3" />
          <input name="max_orders" type="number" required defaultValue={5} className="h-11 rounded-xl border border-border px-3" />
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
