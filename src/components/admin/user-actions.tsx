'use client';

import { useRouter } from '@/i18n/routing';
import { adminUpdateUserStatus } from '@/lib/actions/admin';

export function AdminUserActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const nextStatus: 'active' | 'inactive' = status === 'active' ? 'inactive' : 'active';

  return (
    <button
      type="button"
      className="text-sm text-gold"
      onClick={async () => {
        await adminUpdateUserStatus(id, nextStatus);
        router.refresh();
      }}
    >
      {nextStatus}
    </button>
  );
}
