import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp, PieChart as PieIcon } from 'lucide-react';
import { CATEGORY_COLORS } from '@/hooks/useDashboardData';

const tooltipStyle = {
  backgroundColor: 'rgba(15, 23, 42, 0.95)',
  border: '1px solid rgba(148, 163, 184, 0.25)',
  borderRadius: '12px',
  color: '#f1f5f9',
  fontSize: '13px',
  boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
};

interface ChartsSectionProps {
  monthly: { month: string; registrations: number }[];
  categoryDist: { category: string; count: number }[];
}

export default function ChartsSection({ monthly, categoryDist }: ChartsSectionProps) {
  const total = categoryDist.reduce((s, c) => s + c.count, 0);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
      <div className="xl:col-span-3">
        <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-lg shadow-cyan-500/25">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Registration Analytics</h3>
              <p className="text-xs text-slate-400">New sign-ups over the last 6 months</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <defs>
                  <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'rgba(6,182,212,0.35)', strokeWidth: 2 }} />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  name="Registrations"
                  stroke="#22d3ee"
                  strokeWidth={3}
                  fill="url(#regGradient)"
                  animationDuration={1400}
                  dot={{ r: 4, fill: '#22d3ee', strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#a5f3fc', stroke: '#06b6d4', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="xl:col-span-2">
        <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25">
              <PieIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Category Distribution</h3>
              <p className="text-xs text-slate-400">{total} registrations by event type</p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDist}
                  dataKey="count"
                  nameKey="category"
                  innerRadius="58%"
                  outerRadius="85%"
                  paddingAngle={3}
                  animationDuration={1200}
                  stroke="none"
                >
                  {categoryDist.map((entry) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] ?? '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  verticalAlign="bottom"
                  height={28}
                  formatter={(value: string) => <span className="text-xs text-slate-300">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 h-20 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDist} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <XAxis dataKey="category" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} interval={0} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                <Bar dataKey="count" name="Registrations" radius={[6, 6, 0, 0]} animationDuration={1200}>
                  {categoryDist.map((entry) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] ?? '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
