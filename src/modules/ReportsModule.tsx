import type { ReactElement } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '@/store/useStore';
import { CATEGORIES, RESPONSIBILITIES } from '@/types';
import { percent, statusOf } from '@/utils';
import { CATEGORY_COLORS, monthBuckets, monthKey } from '@/hooks/useDashboardData';
import { Empty, rowClass } from '@/modules/ui';

const tooltip = {
  contentStyle: { backgroundColor: 'rgba(15,23,42,.95)', border: '1px solid rgba(148,163,184,.25)', borderRadius: 12, color: '#f1f5f9', fontSize: 12 },
  itemStyle: { color: '#f1f5f9' },
};
const axis = { stroke: '#64748b', fontSize: 11, tickLine: false, axisLine: false } as const;
const COLORS = ['#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#3b82f6', '#14b8a6'];

function Chart({ title, children }: { title: string; children: ReactElement }) {
  return (
    <div className={rowClass}>
      <h4 className="mb-3 text-sm font-semibold text-white">{title}</h4>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </div>
  );
}

export default function ReportsModule() {
  const { events, registrations, volunteers } = useStore();

  const perEvent = events.map((e) => {
    const regs = registrations.filter((r) => r.eventId === e.id);
    const present = regs.filter((r) => r.attendance === 'present').length;
    const absent = regs.filter((r) => r.attendance === 'absent').length;
    return {
      id: e.id,
      name: e.title.length > 12 ? `${e.title.slice(0, 11)}…` : e.title,
      title: e.title,
      Registrations: regs.length,
      Volunteers: volunteers.filter((v) => v.eventId === e.id).length,
      Present: present,
      Absent: absent,
      rate: percent(present, regs.length),
    };
  });
  const marked = registrations.filter((r) => r.attendance);
  const present = marked.filter((r) => r.attendance === 'present').length;
  const categories = CATEGORIES.map((name) => ({ name, value: events.filter((e) => e.category === name).length })).filter((c) => c.value);
  const duties = RESPONSIBILITIES.map((name) => ({ name, value: volunteers.filter((v) => v.responsibility === name).length })).filter((c) => c.value);
  const trend = monthBuckets(6, 2).map(({ key, month }) => ({ month, Events: events.filter((e) => monthKey(e.start) === key).length }));

  const summary = [
    ['Total events', events.length],
    ['Upcoming events', events.filter((e) => statusOf(e) === 'Upcoming').length],
    ['Registrations', registrations.length],
    ['Unique students', new Set(registrations.map((r) => r.prn)).size],
    ['Volunteer assignments', volunteers.length],
    ['Attendance (of marked)', `${percent(present, marked.length)}%`],
  ];

  if (!events.length) return <Empty text="Create an event to see reports." />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {summary.map(([label, value]) => (
          <div key={label} className={rowClass}>
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Chart title="Registrations by event">
          <BarChart data={perEvent} margin={{ left: -25 }}>
            <XAxis dataKey="name" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tooltip} cursor={false} />
            <Bar dataKey="Registrations" fill="#06b6d4" radius={[6, 6, 0, 0]} />
          </BarChart>
        </Chart>
        <Chart title="Attendance by event">
          <BarChart data={perEvent} margin={{ left: -25 }}>
            <XAxis dataKey="name" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tooltip} cursor={false} /><Legend />
            <Bar dataKey="Present" stackId="a" fill="#10b981" />
            <Bar dataKey="Absent" stackId="a" fill="#f43f5e" />
          </BarChart>
        </Chart>
        <Chart title="Events by category">
          <PieChart>
            <Pie data={categories} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="80%" paddingAngle={3} stroke="none">
              {categories.map((c) => <Cell key={c.name} fill={CATEGORY_COLORS[c.name]} />)}
            </Pie>
            <Tooltip {...tooltip} /><Legend />
          </PieChart>
        </Chart>
        <Chart title="Events per month">
          <LineChart data={trend} margin={{ left: -25, right: 8, top: 8 }}>
            <CartesianGrid stroke="rgba(148,163,184,.12)" vertical={false} />
            <XAxis dataKey="month" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tooltip} />
            <Line type="monotone" dataKey="Events" stroke="#22d3ee" strokeWidth={3} />
          </LineChart>
        </Chart>
        <Chart title="Volunteers by event">
          <BarChart data={perEvent} margin={{ left: -25 }}>
            <XAxis dataKey="name" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tooltip} cursor={false} />
            <Bar dataKey="Volunteers" fill="#f59e0b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </Chart>
        <Chart title="Volunteer responsibilities">
          <PieChart>
            <Pie data={duties} dataKey="value" nameKey="name" outerRadius="75%" stroke="none">
              {duties.map((c, i) => <Cell key={c.name} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip {...tooltip} /><Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </Chart>
      </div>
      <div className={`${rowClass} overflow-x-auto`}>
        <h4 className="mb-2 text-sm font-semibold text-white">Attendance report</h4>
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="text-slate-500">
            <tr>{['Event', 'Registered', 'Present', 'Absent', 'Attendance'].map((h) => <th key={h} className="py-1.5 pr-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {perEvent.map((e) => (
              <tr key={e.id} className="border-t border-slate-700/50">
                <td className="py-1.5 pr-3">{e.title}</td><td>{e.Registrations}</td><td>{e.Present}</td><td>{e.Absent}</td><td>{e.rate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
