'use client';

import { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/client';

export function OpsRealtime({
  table,
  filter,
}: {
  table: 'orders' | 'delivery_tasks';
  filter: string;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`ops-${table}-${filter}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter },
        () => router.refresh()
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [table, filter, router]);

  return null;
}
