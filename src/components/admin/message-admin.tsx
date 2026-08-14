'use client';

import { useRouter } from '@/i18n/routing';
import { adminUpdateMessageStatus } from '@/lib/actions/admin';
import type { ContactMessage } from '@/types/database';

export function MessageAdmin({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter();
  return (
    <div className="rounded-2xl border border-border bg-card divide-y divide-border">
      {messages.map((message) => (
        <div key={message.id} className="p-4">
          <div className="flex justify-between gap-3 mb-2">
            <p className="font-medium">{message.name} · {message.subject}</p>
            <button
              type="button"
              className="text-sm text-gold"
              onClick={async () => {
                await adminUpdateMessageStatus(message.id, message.status === 'new' ? 'read' : 'archived');
                router.refresh();
              }}
            >
              {message.status}
            </button>
          </div>
          <p className="text-sm text-muted-foreground">{message.message}</p>
          <p className="text-xs text-muted-foreground mt-2" dir="ltr">{message.email}</p>
        </div>
      ))}
    </div>
  );
}
