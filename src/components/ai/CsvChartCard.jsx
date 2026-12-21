'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const PIE_COLORS = ['#08B6A5', '#082B4C', '#0EA5E9', '#F59E0B', '#6366F1', '#14B8A6', '#64748B', '#FB7185'];

export function CsvChartCard({ chart }) {
  if (!chart || typeof chart !== 'object') return null;

  if (chart.type === 'summary' && Array.isArray(chart.cards) && chart.cards.length > 0) {
    return (
      <div className="rounded-xl border border-surface-border bg-[#F8FAFC] p-2.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink-secondary">
          <span className="truncate text-[#082B4C]">{chart.title || 'Dataset Summary'}</span>
          {chart.dateRange && <span>{chart.dateRange}</span>}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {chart.cards.map((card, idx) => (
            <div key={idx} className="rounded-lg border border-surface-border bg-white px-2.5 py-1.5">
              <p className="truncate text-[10px] text-ink-secondary">{card.label}</p>
              <p className="truncate text-xs font-bold text-[#082B4C]">{card.value}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const data = Array.isArray(chart.data) ? chart.data : [];
  if (data.length === 0) return null;

  return (
    <div className="rounded-xl border border-surface-border bg-white p-3">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
        <p className="text-[11px] font-bold text-[#082B4C]">{chart.title}</p>
        <div className="flex items-center gap-2 text-[10px] text-ink-secondary">
          {chart.unit && <span>Unit: {chart.unit}</span>}
          {chart.dateRange && <span>{chart.dateRange}</span>}
        </div>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chart.type === 'line' ? (
            <LineChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF2" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748B' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#E5EDF2' }} />
              <Line type="monotone" dataKey="value" stroke="#08B6A5" strokeWidth={2} dot={{ r: 3, fill: '#082B4C' }} />
            </LineChart>
          ) : chart.type === 'pie' ? (
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius={62} label={({ name }) => String(name).slice(0, 12)}>
                {data.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#E5EDF2' }} />
            </PieChart>
          ) : (
            <BarChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EDF2" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748B' }} interval={0} tickFormatter={(v) => String(v).slice(0, 10)} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#E5EDF2' }} />
              <Bar dataKey="value" fill="#08B6A5" radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
