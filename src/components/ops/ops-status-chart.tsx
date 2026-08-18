'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function OpsStatusChart({ data }: { data: Array<{ name: string; value: number }> }) {
  const rows = data.filter((row) => row.value > 0);
  if (!rows.length) return null;
  return (
    <div className="h-64 ds-card-admin p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="value" fill="#C9A24A" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
